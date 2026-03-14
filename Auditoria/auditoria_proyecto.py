import ast
import json
import logging
import zipfile
from dataclasses import dataclass, asdict
from pathlib import Path, PurePosixPath
from datetime import datetime, timezone
from collections import Counter
from typing import Optional, List, Dict, Any, Iterable
import re


# =========================================================
# CONFIGURACIÓN DE LOGGING
# =========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s | %(message)s"
)
logger = logging.getLogger("project_auditor")


# =========================================================
# CONSTANTES
# =========================================================

TEXT_EXTENSIONS = {
    ".py", ".js", ".ts", ".tsx", ".jsx", ".json", ".md", ".txt",
    ".html", ".css", ".scss", ".sql", ".yml", ".yaml", ".env",
    ".toml", ".ini", ".sh", ".bat", ".ps1", ".xml"
}

IGNORE_DIRS = {
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    "__pycache__",
    ".next",
    ".vite",
    ".turbo",
    ".cache",
    "out",
    "vendor"
}

IGNORE_FILES = {
    ".DS_Store",
    "Thumbs.db"
}

MAX_CONTENT_CHARS = 2_000_000  # protección razonable para no crear JSON absurdamente gigantes


# =========================================================
# HELPERS
# =========================================================

def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def detect_language(file_path: str) -> str:
    ext = Path(file_path).suffix.lower()
    mapping = {
        ".py": "python",
        ".js": "javascript",
        ".ts": "typescript",
        ".tsx": "typescript-react",
        ".jsx": "javascript-react",
        ".json": "json",
        ".html": "html",
        ".css": "css",
        ".scss": "scss",
        ".sql": "sql",
        ".md": "markdown",
        ".yml": "yaml",
        ".yaml": "yaml",
        ".xml": "xml",
        ".sh": "bash",
        ".bat": "batch",
        ".ps1": "powershell",
        ".toml": "toml",
        ".ini": "ini",
        ".txt": "text",
        ".env": "dotenv"
    }
    return mapping.get(ext, "unknown")


def is_text_file(path_str: str) -> bool:
    return Path(path_str).suffix.lower() in TEXT_EXTENSIONS


def should_ignore_path(path_str: str) -> bool:
    path = PurePosixPath(path_str)

    if path.name in IGNORE_FILES:
        return True

    return any(part in IGNORE_DIRS for part in path.parts)


def safe_json_filename(path_str: str) -> str:
    sanitized = re.sub(r"[^a-zA-Z0-9._-]+", "_", path_str.strip())
    sanitized = sanitized.strip("._")
    return f"{sanitized or 'file'}.json"


def truncate_content(content: str, max_chars: int = MAX_CONTENT_CHARS) -> tuple[str, bool]:
    if len(content) <= max_chars:
        return content, False
    return content[:max_chars], True


def build_tree(paths: List[str]) -> Dict[str, Any]:
    root: Dict[str, Any] = {}
    for path_str in paths:
        current = root
        for part in PurePosixPath(path_str).parts:
            current = current.setdefault(part, {})
    return root


# =========================================================
# MODELOS
# =========================================================

@dataclass
class SourceFile:
    path: str
    name: str
    extension: str
    size_bytes: int
    is_text: bool
    content: Optional[str] = None
    read_error: Optional[str] = None


# =========================================================
# ANALIZADORES
# =========================================================

class PythonAnalyzer:
    @staticmethod
    def analyze(content: str) -> Dict[str, Any]:
        result = {
            "language": "python",
            "lines": len(content.splitlines()),
            "classes_count": 0,
            "functions_count": 0,
            "async_functions_count": 0,
            "imports": [],
            "classes": [],
            "functions": [],
            "errors": []
        }

        try:
            tree = ast.parse(content)

            for node in ast.walk(tree):
                if isinstance(node, ast.ClassDef):
                    result["classes_count"] += 1
                    result["classes"].append({
                        "name": node.name,
                        "line": getattr(node, "lineno", None),
                        "bases": [
                            getattr(base, "id", None) or getattr(base, "attr", None)
                            for base in node.bases
                        ]
                    })

                elif isinstance(node, ast.FunctionDef):
                    result["functions_count"] += 1
                    result["functions"].append({
                        "name": node.name,
                        "line": getattr(node, "lineno", None),
                        "args_count": len(node.args.args),
                        "async": False
                    })

                elif isinstance(node, ast.AsyncFunctionDef):
                    result["async_functions_count"] += 1
                    result["functions"].append({
                        "name": node.name,
                        "line": getattr(node, "lineno", None),
                        "args_count": len(node.args.args),
                        "async": True
                    })

                elif isinstance(node, ast.Import):
                    for alias in node.names:
                        result["imports"].append(alias.name)

                elif isinstance(node, ast.ImportFrom):
                    module = node.module or ""
                    for alias in node.names:
                        full_name = f"{module}.{alias.name}" if module else alias.name
                        result["imports"].append(full_name)

            result["imports"] = sorted(set(result["imports"]))

        except SyntaxError as exc:
            result["errors"].append(f"SyntaxError: {exc}")
        except Exception as exc:
            result["errors"].append(f"UnexpectedError: {exc}")

        return result


class GenericCodeAnalyzer:
    IMPORT_PATTERNS = [
        r'^\s*import\s+([a-zA-Z0-9_\-./@]+)',
        r'^\s*from\s+["\']([^"\']+)["\']',
        r'^\s*const\s+.*?=\s*require\(["\']([^"\']+)["\']\)',
        r'^\s*import\s+.*?\s+from\s+["\']([^"\']+)["\']'
    ]

    FUNCTION_PATTERNS = [
        r'\bfunction\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(',
        r'\bconst\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*\(',
        r'\basync\s+function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(',
        r'\bclass\s+([a-zA-Z_][a-zA-Z0-9_]*)\b'
    ]

    @classmethod
    def analyze(cls, content: str, language: str) -> Dict[str, Any]:
        imports = []
        discovered_symbols = []

        for line in content.splitlines():
            for pattern in cls.IMPORT_PATTERNS:
                matches = re.findall(pattern, line)
                imports.extend(matches)

            for pattern in cls.FUNCTION_PATTERNS:
                matches = re.findall(pattern, line)
                discovered_symbols.extend(matches)

        return {
            "language": language,
            "lines": len(content.splitlines()),
            "imports": sorted(set(imports)),
            "discovered_symbols": sorted(set(discovered_symbols))
        }


class FileAnalyzer:
    @staticmethod
    def analyze(file: SourceFile) -> Dict[str, Any]:
        language = detect_language(file.path)

        if not file.is_text:
            return {
                "path": file.path,
                "name": file.name,
                "extension": file.extension,
                "language": language,
                "size_bytes": file.size_bytes,
                "is_text": False,
                "analysis": None,
                "content": None
            }

        if file.read_error:
            return {
                "path": file.path,
                "name": file.name,
                "extension": file.extension,
                "language": language,
                "size_bytes": file.size_bytes,
                "is_text": True,
                "analysis": None,
                "content": None,
                "read_error": file.read_error
            }

        safe_content, was_truncated = truncate_content(file.content or "")

        if file.extension == ".py":
            analysis = PythonAnalyzer.analyze(safe_content)
        elif file.extension in {".js", ".ts", ".tsx", ".jsx"}:
            analysis = GenericCodeAnalyzer.analyze(safe_content, language)
        else:
            analysis = {
                "language": language,
                "lines": len(safe_content.splitlines())
            }

        return {
            "path": file.path,
            "name": file.name,
            "extension": file.extension,
            "language": language,
            "size_bytes": file.size_bytes,
            "is_text": True,
            "content_truncated": was_truncated,
            "analysis": analysis,
            "content": safe_content
        }


# =========================================================
# CARGADORES DE FUENTE
# =========================================================

class SourceLoader:
    def load(self, source_path: Path) -> List[SourceFile]:
        raise NotImplementedError


class DirectoryLoader(SourceLoader):
    def load(self, source_path: Path) -> List[SourceFile]:
        files: List[SourceFile] = []

        for item in source_path.rglob("*"):
            if not item.is_file():
                continue

            relative_path = item.relative_to(source_path).as_posix()

            if should_ignore_path(relative_path):
                continue

            ext = item.suffix.lower()
            text_flag = is_text_file(relative_path)

            record = SourceFile(
                path=relative_path,
                name=item.name,
                extension=ext,
                size_bytes=item.stat().st_size,
                is_text=text_flag
            )

            if text_flag:
                try:
                    record.content = item.read_text(encoding="utf-8", errors="ignore")
                except Exception as exc:
                    record.read_error = str(exc)

            files.append(record)

        return sorted(files, key=lambda f: f.path)


class ZipLoader(SourceLoader):
    def load(self, source_path: Path) -> List[SourceFile]:
        files: List[SourceFile] = []

        with zipfile.ZipFile(source_path, "r") as zipf:
            for info in zipf.infolist():
                if info.is_dir():
                    continue

                relative_path = PurePosixPath(info.filename).as_posix()

                if should_ignore_path(relative_path):
                    continue

                ext = Path(relative_path).suffix.lower()
                text_flag = is_text_file(relative_path)

                record = SourceFile(
                    path=relative_path,
                    name=Path(relative_path).name,
                    extension=ext,
                    size_bytes=info.file_size,
                    is_text=text_flag
                )

                if text_flag:
                    try:
                        record.content = zipf.read(info.filename).decode("utf-8", errors="ignore")
                    except Exception as exc:
                        record.read_error = str(exc)

                files.append(record)

        return sorted(files, key=lambda f: f.path)


# =========================================================
# EXPORTADOR JSON
# =========================================================

class JsonExporter:
    def __init__(self, output_dir: Path):
        self.output_dir = output_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def save_json(self, filename: str, data: Dict[str, Any]) -> Path:
        output_file = self.output_dir / filename
        output_file.write_text(
            json.dumps(data, indent=2, ensure_ascii=False),
            encoding="utf-8"
        )
        return output_file

    def save_per_file_json(self, folder_name: str, analyzed_files: List[Dict[str, Any]]) -> Path:
        folder = self.output_dir / folder_name
        folder.mkdir(parents=True, exist_ok=True)

        for item in analyzed_files:
            filename = safe_json_filename(item["path"])
            (folder / filename).write_text(
                json.dumps(item, indent=2, ensure_ascii=False),
                encoding="utf-8"
            )

        return folder


# =========================================================
# AUDITOR SENIOR
# =========================================================

class ProjectAuditor:
    def __init__(self, source_path: Path, output_dir: Path):
        self.source_path = source_path
        self.output_dir = output_dir
        self.exporter = JsonExporter(output_dir)

    def _resolve_loader(self) -> SourceLoader:
        if self.source_path.is_dir():
            return DirectoryLoader()

        if self.source_path.is_file() and self.source_path.suffix.lower() == ".zip":
            return ZipLoader()

        raise ValueError("La fuente debe ser una carpeta del proyecto o un archivo .zip válido.")

    def load_files(self) -> List[SourceFile]:
        loader = self._resolve_loader()
        files = loader.load(self.source_path)
        logger.info("Archivos cargados: %s", len(files))
        return files

    def generate_structure_json(self, files: List[SourceFile]) -> Path:
        paths = [f.path for f in files]
        structure = {
            "generated_at": utc_now_iso(),
            "source": str(self.source_path),
            "tree": build_tree(paths),
            "flat_files": [
                {
                    "path": f.path,
                    "name": f.name,
                    "extension": f.extension,
                    "size_bytes": f.size_bytes,
                    "is_text": f.is_text,
                    "language": detect_language(f.path)
                }
                for f in files
            ]
        }
        return self.exporter.save_json("project_structure.json", structure)

    def generate_summary_json(self, files: List[SourceFile]) -> Path:
        extension_counter = Counter()
        language_counter = Counter()
        imports_counter = Counter()
        read_errors = []

        total_lines = 0
        python_files = 0
        total_classes = 0
        total_functions = 0
        total_async_functions = 0
        text_files = 0
        binary_files = 0

        for file in files:
            extension_counter[file.extension or "[no_extension]"] += 1
            language_counter[detect_language(file.path)] += 1

            if file.is_text:
                text_files += 1
            else:
                binary_files += 1
                continue

            if file.read_error:
                read_errors.append({
                    "path": file.path,
                    "error": file.read_error
                })
                continue

            content = file.content or ""
            total_lines += len(content.splitlines())

            if file.extension == ".py":
                python_files += 1
                py_analysis = PythonAnalyzer.analyze(content)
                total_classes += py_analysis["classes_count"]
                total_functions += py_analysis["functions_count"]
                total_async_functions += py_analysis["async_functions_count"]
                imports_counter.update(py_analysis["imports"])

            elif file.extension in {".js", ".ts", ".tsx", ".jsx"}:
                js_analysis = GenericCodeAnalyzer.analyze(content, detect_language(file.path))
                imports_counter.update(js_analysis["imports"])

        summary = {
            "generated_at": utc_now_iso(),
            "source": str(self.source_path),
            "totals": {
                "files": len(files),
                "text_files": text_files,
                "binary_or_non_indexed_files": binary_files,
                "total_lines_text": total_lines
            },
            "by_extension": dict(sorted(extension_counter.items())),
            "by_language": dict(sorted(language_counter.items())),
            "python_metrics": {
                "python_files": python_files,
                "classes": total_classes,
                "functions": total_functions,
                "async_functions": total_async_functions
            },
            "top_imports": dict(imports_counter.most_common(100)),
            "read_errors": read_errors
        }

        return self.exporter.save_json("project_summary.json", summary)

    def generate_baseline_json(self, files: List[SourceFile]) -> Path:
        analyzed_files = [FileAnalyzer.analyze(file) for file in files]

        baseline = {
            "generated_at": utc_now_iso(),
            "source": str(self.source_path),
            "total_files": len(analyzed_files),
            "files": analyzed_files
        }

        self.exporter.save_per_file_json("files_json", analyzed_files)
        return self.exporter.save_json("project_baseline.json", baseline)

    def generate_full_audit(self) -> None:
        files = self.load_files()
        structure_path = self.generate_structure_json(files)
        summary_path = self.generate_summary_json(files)
        baseline_path = self.generate_baseline_json(files)

        logger.info("Auditoría completada.")
        logger.info("Estructura: %s", structure_path)
        logger.info("Resumen: %s", summary_path)
        logger.info("Baseline: %s", baseline_path)

    def analyze_specific_file(self, target_query: str) -> None:
        files = self.load_files()

        matches = [
            file for file in files
            if target_query.lower() in file.path.lower()
            or target_query.lower() == file.name.lower()
        ]

        if not matches:
            logger.warning("No se encontró ningún archivo con el criterio: %s", target_query)
            return

        if len(matches) > 1:
            print("\nSe encontraron múltiples coincidencias:\n")
            for idx, file in enumerate(matches, start=1):
                print(f"{idx}. {file.path}")

            raw_option = input("\nSeleccione el número del archivo a analizar: ").strip()

            try:
                option = int(raw_option)
                if option < 1 or option > len(matches):
                    raise ValueError("Selección fuera de rango.")
                selected = matches[option - 1]
            except Exception as exc:
                logger.error("Selección inválida: %s", exc)
                return
        else:
            selected = matches[0]

        analyzed = FileAnalyzer.analyze(selected)
        output_path = self.exporter.save_json("specific_file_analysis.json", analyzed)

        logger.info("Archivo analizado: %s", selected.path)
        logger.info("Resultado: %s", output_path)


# =========================================================
# INTERFAZ DE CONSOLA
# =========================================================

def ask_source_path() -> Path:
    raw = input("Ingrese la ruta de la carpeta del proyecto o del archivo .zip: ").strip().strip('"').strip("'")
    path = Path(raw)

    if not raw:
        raise ValueError("Debe proporcionar una ruta válida.")

    if not path.exists():
        raise FileNotFoundError(f"No existe la ruta indicada: {path}")

    return path


def ask_output_dir() -> Path:
    raw = input("Ingrese la carpeta de salida para los JSON (Enter = auditoria_resultado_json): ").strip()
    return Path(raw) if raw else Path("auditoria_resultado_json")


def ask_mode() -> str:
    print("\nSeleccione el modo de operación:")
    print("1. Auditoría completa del proyecto")
    print("2. Analizar un archivo específico")

    choice = input("Opción: ").strip()
    if choice not in {"1", "2"}:
        raise ValueError("La opción debe ser 1 o 2.")
    return choice


def ask_target_file() -> str:
    raw = input("Ingrese el nombre o ruta parcial del archivo que desea analizar: ").strip()
    if not raw:
        raise ValueError("Debe indicar el nombre o ruta parcial del archivo.")
    return raw


def main() -> None:
    try:
        source_path = ask_source_path()
        output_dir = ask_output_dir()
        mode = ask_mode()

        auditor = ProjectAuditor(source_path=source_path, output_dir=output_dir)

        if mode == "1":
            auditor.generate_full_audit()
        else:
            target_file = ask_target_file()
            auditor.analyze_specific_file(target_file)

    except Exception as exc:
        logger.error("Proceso detenido: %s", exc)


if __name__ == "__main__":
    main()