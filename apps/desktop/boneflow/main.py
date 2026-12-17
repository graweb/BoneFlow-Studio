from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image
from PySide6.QtCore import QObject, QUrl, Signal, Slot
from PySide6.QtGui import QAction, QKeySequence, QShortcut
from PySide6.QtWebChannel import QWebChannel
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineSettings
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWidgets import QApplication, QFileDialog, QMainWindow

MAX_REQUEST_BYTES = 64_000_000


class Bridge(QObject):
    response = Signal(str)

    @Slot(str)
    def request(self, raw: str) -> None:
        request_id = "unknown"
        try:
            if len(raw.encode("utf-8")) > MAX_REQUEST_BYTES:
                raise ValueError("Payload excede 64 MB")
            data = json.loads(raw)
            if not isinstance(data, dict) or data.get("protocolVersion") != 1:
                raise ValueError("Versão de protocolo inválida")
            request_id = data.get("id")
            method = data.get("method")
            params = data.get("params", {})
            if (
                not isinstance(request_id, str)
                or not isinstance(method, str)
                or not isinstance(params, dict)
            ):
                raise ValueError("Request inválido")
            if method == "asset.import":
                result = self._import_asset()
            elif method == "project.save":
                result = self._save_project(params)
            elif method == "project.open":
                result = self._open_project()
            elif method == "export.choose":
                result = self._choose_export()
            elif method == "export.frame":
                result = self._export_frame(params)
            else:
                raise ValueError(f"Método não suportado: {method}")
            self.response.emit(json.dumps({"id": request_id, "ok": True, "result": result}))
        except Exception as exc:  # noqa: BLE001
            self.response.emit(
                json.dumps(
                    {
                        "id": request_id,
                        "ok": False,
                        "error": {"code": "INVALID_INPUT", "message": str(exc)},
                    }
                )
            )

    def _import_asset(self) -> dict | None:
        paths, _ = QFileDialog.getOpenFileNames(None, "Importar partes PNG", "", "PNG (*.png)")
        if not paths:
            raise ValueError("Importação cancelada")
        import base64
        from io import BytesIO

        assets = []
        total_bytes = 0
        for path in paths:
            with Image.open(path) as image:
                if image.format != "PNG" or image.width > 4096 or image.height > 4096:
                    raise ValueError("PNG inválido ou maior que 4096 × 4096")
                rgba = image.convert("RGBA")
                buffer = BytesIO()
                rgba.save(buffer, format="PNG")
                total_bytes += buffer.tell()
                if total_bytes > 46_000_000:
                    raise ValueError("Partes PNG excedem o limite agregado de 46 MB")
                assets.append(
                    {
                        "id": __import__("uuid").uuid4().hex,
                        "name": os.path.basename(path),
                        "dataUrl": "data:image/png;base64,"
                        + base64.b64encode(buffer.getvalue()).decode("ascii"),
                        "width": rgba.width,
                        "height": rgba.height,
                    }
                )
        return {"assets": assets}

    def _save_project(self, params: dict) -> dict:
        path, _ = QFileDialog.getSaveFileName(
            None, "Salvar projeto", "", "BoneFlow JSON (*.boneflow.json)"
        )
        if not path:
            raise ValueError("Salvamento cancelado")
        project = params.get("project")
        if (
            not isinstance(project, dict)
            or project.get("format") != "boneflow"
            or project.get("version") != "0.1.0"
        ):
            raise ValueError("Documento inválido ou versão não suportada")
        payload = json.dumps(project, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        temp = path + ".tmp"
        with open(temp, "w", encoding="utf-8") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp, path)
        return {"saved": True}

    def _choose_export(self) -> dict:
        directory = QFileDialog.getExistingDirectory(None, "Exportar sequência PNG")
        if not directory:
            raise ValueError("Exportação cancelada")
        return {"directory": directory}

    def _export_frame(self, params: dict) -> dict:
        directory = params.get("directory")
        name = params.get("name")
        data_url = params.get("dataUrl")
        if not isinstance(directory, str) or not os.path.isdir(directory):
            raise ValueError("Destino de exportação inválido")
        if not isinstance(name, str) or os.path.basename(name) != name or not name.endswith(".png"):
            raise ValueError("Nome de frame inválido")
        prefix = "data:image/png;base64,"
        if not isinstance(data_url, str) or not data_url.startswith(prefix):
            raise ValueError("Frame não é PNG")
        import base64
        from io import BytesIO

        if len(data_url.encode("utf-8")) > MAX_REQUEST_BYTES:
            raise ValueError("Frame excede o limite de 64 MB")
        raw_image = base64.b64decode(data_url[len(prefix) :], validate=True)
        with Image.open(BytesIO(raw_image)) as image:
            if image.format != "PNG":
                raise ValueError("PNG exportado inválido")
            image.save(os.path.join(directory, name), format="PNG")
        return {"saved": name}

    def _open_project(self) -> dict:
        path, _ = QFileDialog.getOpenFileName(
            None, "Abrir projeto", "", "BoneFlow JSON (*.boneflow.json)"
        )
        if not path:
            raise ValueError("Abertura cancelada")
        if os.path.getsize(path) > 30_000_000:
            raise ValueError("Projeto excede o limite de 30 MB")
        with open(path, encoding="utf-8") as stream:
            value = json.load(stream)
        if (
            not isinstance(value, dict)
            or value.get("format") != "boneflow"
            or value.get("version") != "0.1.0"
        ):
            raise ValueError("Projeto inválido ou versão não suportada")
        return value


class LocalPage(QWebEnginePage):
    def acceptNavigationRequest(
        self, url: QUrl, nav_type: QWebEnginePage.NavigationType, is_main_frame: bool
    ) -> bool:
        return url.scheme() in {"file", "qrc", "http"} and (
            url.scheme() != "http" or url.host() == "127.0.0.1"
        )


class MainWindow(QMainWindow):
    def __init__(self) -> None:
        super().__init__()
        self.setWindowTitle("BoneFlow Studio")
        self.resize(1440, 900)
        self._fullscreen_shortcut = QShortcut(QKeySequence("F11"), self)
        self._fullscreen_shortcut.activated.connect(self.toggle_fullscreen)
        self._escape_shortcut = QShortcut(QKeySequence("Escape"), self)
        self._escape_shortcut.activated.connect(self.leave_fullscreen)
        self.view = QWebEngineView(self)
        self.view.setPage(LocalPage(self.view))
        self.view.settings().setAttribute(
            QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls, False
        )
        self.channel = QWebChannel(self.view.page())
        self.bridge = Bridge(self)
        self.channel.registerObject("bridge", self.bridge)
        self.view.page().setWebChannel(self.channel)
        self.setCentralWidget(self.view)
        self._menu()
        self.dev_server: subprocess.Popen[bytes] | None = None
        url = os.environ.get("BONEFLOW_DEV_URL")
        if url:
            self._ensure_dev_server(url)
            self.view.setUrl(QUrl(url))
        else:
            repo_root = Path(__file__).resolve().parents[3]
            built = repo_root / "dist" / "index.html"
            if not built.is_file():
                raise FileNotFoundError(
                    f"Bundle do editor não encontrado: {built}. Rode `npm run build` "
                    "ou inicie em desenvolvimento com BONEFLOW_DEV_URL=http://127.0.0.1:5173."
                )
            self.view.setUrl(QUrl.fromLocalFile(str(built)))

    def _ensure_dev_server(self, url: str) -> None:
        parsed = urlsplit(url)
        if parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost"}:
            raise ValueError("BONEFLOW_DEV_URL deve apontar para HTTP local (localhost)")
        if parsed.port not in {None, 5173}:
            raise ValueError("O servidor Vite automático usa a porta 5173")
        if self._server_ready(url):
            return
        repo_root = Path(__file__).resolve().parents[3]
        vite = repo_root / "node_modules" / ".bin" / "vite"
        if not vite.exists():
            raise RuntimeError(
                "Servidor Vite indisponível e dependências JS não instaladas. "
                "Rode `pnpm install --frozen-lockfile` na raiz e tente novamente."
            )
        log_path = Path(tempfile.gettempdir()) / "boneflow-vite.log"
        log = log_path.open("ab")
        self.dev_server = subprocess.Popen(
            [str(vite), "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
            cwd=repo_root,
            stdout=log,
            stderr=subprocess.STDOUT,
        )
        log.close()
        deadline = time.monotonic() + 20
        while time.monotonic() < deadline:
            if self.dev_server.poll() is not None:
                raise RuntimeError(f"Vite encerrou ao iniciar. Consulte o log: {log_path}")
            if self._server_ready(url):
                return
            time.sleep(0.2)
        self.dev_server.terminate()
        raise RuntimeError(f"Vite não respondeu em 20 segundos. Consulte o log: {log_path}")

    @staticmethod
    def _server_ready(url: str) -> bool:
        try:
            with urllib.request.urlopen(url, timeout=0.5) as response:
                return response.status == 200
        except urllib.error.URLError, TimeoutError, ValueError:
            return False

    def closeEvent(self, event) -> None:  # noqa: N802
        if self.dev_server and self.dev_server.poll() is None:
            self.dev_server.terminate()
            try:
                self.dev_server.wait(timeout=2)
            except subprocess.TimeoutExpired:
                self.dev_server.kill()
        super().closeEvent(event)

    def _menu(self) -> None:
        file_menu = self.menuBar().addMenu("Arquivo")
        for label, method in (
            ("Importar PNG", "asset.import"),
            ("Abrir projeto", "project.open"),
            ("Salvar projeto", "project.save"),
        ):
            action = QAction(label, self)
            action.triggered.connect(lambda checked=False, m=method: self._dispatch(m))
            file_menu.addAction(action)
        view_menu = self.menuBar().addMenu("Exibir")
        fullscreen_action = QAction("Alternar tela cheia (F11)", self)
        fullscreen_action.triggered.connect(self.toggle_fullscreen)
        view_menu.addAction(fullscreen_action)

    def toggle_fullscreen(self) -> None:
        if self.isFullScreen():
            self.showMaximized()
        else:
            self.showFullScreen()

    def leave_fullscreen(self) -> None:
        if self.isFullScreen():
            self.showMaximized()

    def _dispatch(self, method: str) -> None:
        script = (
            "window.dispatchEvent(new CustomEvent('boneflow-menu',{detail:"
            + json.dumps(method)
            + "}))"
        )
        self.view.page().runJavaScript(script)


def main() -> int:
    app = QApplication(sys.argv)
    window = MainWindow()
    window.showMaximized()
    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
