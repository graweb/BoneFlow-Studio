import json

import pytest


def validate_minimal(value: dict) -> dict:
    if value.get("format") != "boneflow" or value.get("version") != "0.1.0":
        raise ValueError("unsupported version")
    if set(value) - {"format", "version", "id", "name", "canvas", "asset", "bones"}:
        raise ValueError("unsupported fields")
    return value


def test_versioned_project_roundtrip():
    project = {"format": "boneflow", "version": "0.1.0", "id": "p", "name": "test", "canvas": {"width": 10, "height": 20}, "asset": None, "bones": []}
    assert validate_minimal(json.loads(json.dumps(project))) == project


def test_full_format_fields_are_rejected():
    project = {"format": "boneflow", "version": "0.1.0", "bones": [], "meshes": []}
    with pytest.raises(ValueError, match="unsupported fields"):
        validate_minimal(project)
