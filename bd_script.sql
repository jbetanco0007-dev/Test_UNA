//*JSON técnico recomendado*//
{
  "database_name": "academic_platform",
  "schema": "public",
  "version": "1.0.0",
  "domain": "plataforma_academica_universitaria",
  "description": "Base de datos para gestionar componentes académicos, unidades, encuentros, recursos, pruebas, preguntas, intentos, respuestas, entregas y progreso estudiantil.",
  "primary_goal": "Permitir que estudiantes se registren, accedan a encuentros académicos, consuman recursos, realicen evaluaciones y registren su progreso.",
  "tables": {
    "academic_components": {
      "entity_type": "catalog",
      "purpose": "Define los componentes o asignaturas académicas principales.",
      "primary_key": ["id"],
      "foreign_keys": [],
      "columns": {
        "id": {
          "type": "bigint",
          "nullable": false,
          "generated": "always_identity",
          "is_primary_key": true
        },
        "code": {
          "type": "text",
          "nullable": true,
          "unique": true,
          "description": "Código único del componente académico."
        },
        "name": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(name) <> ''"],
          "description": "Nombre del componente."
        },
        "description": {
          "type": "text",
          "nullable": true
        },
        "is_active": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "children": ["academic_units"]
    },
    "academic_units": {
      "entity_type": "catalog",
      "purpose": "Agrupa los contenidos por unidad dentro de un componente académico.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "component_id",
          "references": "academic_components.id",
          "constraint_name": "academic_units_component_fk"
        }
      ],
      "columns": {
        "id": {
          "type": "bigint",
          "nullable": false,
          "generated": "always_identity",
          "is_primary_key": true
        },
        "component_id": {
          "type": "bigint",
          "nullable": false,
          "is_foreign_key": true,
          "references": "academic_components.id"
        },
        "unit_number": {
          "type": "integer",
          "nullable": false,
          "checks": ["unit_number >= 1"]
        },
        "title": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(title) <> ''"]
        },
        "description": {
          "type": "text",
          "nullable": true
        },
        "is_published": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "sort_order": {
          "type": "integer",
          "nullable": false,
          "default": 1,
          "checks": ["sort_order >= 1"]
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["academic_components"],
      "children": ["academic_encounters"]
    },
    "academic_encounters": {
      "entity_type": "content",
      "purpose": "Representa encuentros o sesiones académicas dentro de una unidad.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "unit_id",
          "references": "academic_units.id",
          "constraint_name": "academic_encounters_unit_fk"
        }
      ],
      "columns": {
        "id": {
          "type": "integer",
          "nullable": false,
          "is_primary_key": true
        },
        "unit_id": {
          "type": "bigint",
          "nullable": false,
          "is_foreign_key": true,
          "references": "academic_units.id"
        },
        "encounter_number": {
          "type": "integer",
          "nullable": false,
          "checks": ["encounter_number >= 1"]
        },
        "title": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(title) <> ''"]
        },
        "description": {
          "type": "text",
          "nullable": true
        },
        "learning_objectives": {
          "type": "text",
          "nullable": true
        },
        "content_summary": {
          "type": "text",
          "nullable": true
        },
        "is_published": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "sort_order": {
          "type": "integer",
          "nullable": false,
          "default": 1,
          "checks": ["sort_order >= 1"]
        },
        "estimated_minutes": {
          "type": "integer",
          "nullable": true,
          "checks": ["estimated_minutes IS NULL OR estimated_minutes >= 1"]
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["academic_units"],
      "children": [
        "encounter_resources",
        "encounter_submissions",
        "encounter_tests",
        "student_encounter_progress"
      ]
    },
    "profiles": {
      "entity_type": "user",
      "purpose": "Perfil académico del usuario autenticado en el sistema.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "id",
          "references": "auth.users.id",
          "constraint_name": "profiles_id_fkey"
        }
      ],
      "columns": {
        "id": {
          "type": "uuid",
          "nullable": false,
          "is_primary_key": true,
          "is_foreign_key": true,
          "references": "auth.users.id"
        },
        "email": {
          "type": "text",
          "nullable": false,
          "unique": true,
          "checks": ["btrim(email) <> ''"]
        },
        "nombre": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(nombre) <> ''"]
        },
        "carrera": {
          "type": "text",
          "nullable": true
        },
        "grupo": {
          "type": "text",
          "nullable": true
        },
        "rol": {
          "type": "text",
          "nullable": true,
          "default": "student",
          "enum": ["student", "teacher", "admin"]
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": true,
          "default": "now()"
        },
        "turno": {
          "type": "text",
          "nullable": true,
          "enum": ["diario", "sabatino", "dominical"]
        }
      },
      "children": [
        "encounter_submissions",
        "student_encounter_progress",
        "test_attempts"
      ]
    },
    "encounter_resources": {
      "entity_type": "resource",
      "purpose": "Recursos didácticos asociados a un encuentro.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "encounter_id",
          "references": "academic_encounters.id",
          "constraint_name": "encounter_resources_encounter_fk"
        }
      ],
      "columns": {
        "id": {
          "type": "uuid",
          "nullable": false,
          "default": "gen_random_uuid()",
          "is_primary_key": true
        },
        "encounter_id": {
          "type": "integer",
          "nullable": false,
          "is_foreign_key": true,
          "references": "academic_encounters.id"
        },
        "title": {
          "type": "text",
          "nullable": false
        },
        "description": {
          "type": "text",
          "nullable": true
        },
        "resource_type": {
          "type": "text",
          "nullable": false,
          "enum": ["pdf", "video", "link", "document", "practice_guide", "form"]
        },
        "resource_url": {
          "type": "text",
          "nullable": true
        },
        "file_path": {
          "type": "text",
          "nullable": true
        },
        "is_published": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "sort_order": {
          "type": "integer",
          "nullable": false,
          "default": 1
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["academic_encounters"]
    },
    "encounter_submissions": {
      "entity_type": "submission",
      "purpose": "Entregas realizadas por estudiantes en un encuentro.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "encounter_id",
          "references": "academic_encounters.id",
          "constraint_name": "encounter_submissions_encounter_fk"
        },
        {
          "column": "student_id",
          "references": "profiles.id",
          "constraint_name": "encounter_submissions_student_id_fkey"
        }
      ],
      "columns": {
        "id": {
          "type": "uuid",
          "nullable": false,
          "default": "gen_random_uuid()",
          "is_primary_key": true
        },
        "encounter_id": {
          "type": "integer",
          "nullable": false,
          "is_foreign_key": true,
          "references": "academic_encounters.id"
        },
        "student_id": {
          "type": "uuid",
          "nullable": false,
          "is_foreign_key": true,
          "references": "profiles.id"
        },
        "submission_type": {
          "type": "text",
          "nullable": false,
          "enum": ["file", "link"]
        },
        "file_path": {
          "type": "text",
          "nullable": true
        },
        "external_url": {
          "type": "text",
          "nullable": true
        },
        "comments": {
          "type": "text",
          "nullable": true
        },
        "status": {
          "type": "text",
          "nullable": false,
          "default": "submitted",
          "enum": ["submitted", "reviewed", "returned"]
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["academic_encounters", "profiles"]
    },
    "encounter_tests": {
      "entity_type": "assessment",
      "purpose": "Prueba evaluativa principal asociada a un encuentro.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "encounter_id",
          "references": "academic_encounters.id",
          "constraint_name": "encounter_tests_encounter_fk"
        }
      ],
      "columns": {
        "id": {
          "type": "bigint",
          "nullable": false,
          "default": "nextval('encounter_tests_id_seq')",
          "is_primary_key": true
        },
        "encounter_id": {
          "type": "integer",
          "nullable": false,
          "unique": true,
          "is_foreign_key": true,
          "references": "academic_encounters.id",
          "relationship_note": "1 encuentro tiene 1 test"
        },
        "title": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(title) <> ''"]
        },
        "description": {
          "type": "text",
          "nullable": true
        },
        "is_published": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "access_password": {
          "type": "text",
          "nullable": true,
          "checks": ["access_password IS NULL OR btrim(access_password) <> ''"]
        },
        "allowed_attempts": {
          "type": "integer",
          "nullable": false,
          "default": 1,
          "checks": ["allowed_attempts >= 1"]
        },
        "time_limit_minutes": {
          "type": "integer",
          "nullable": false,
          "default": 20,
          "checks": ["time_limit_minutes >= 1"]
        },
        "question_count": {
          "type": "integer",
          "nullable": false,
          "default": 20,
          "checks": ["question_count >= 1"]
        },
        "question_pool_size": {
          "type": "integer",
          "nullable": false,
          "default": 50,
          "checks": ["question_pool_size >= 1"]
        },
        "shuffle_questions": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "shuffle_options": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "show_result_summary": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "show_correct_answers": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "max_score": {
          "type": "numeric",
          "nullable": false,
          "default": 5,
          "checks": ["max_score >= 0"]
        },
        "access_password_hash": {
          "type": "text",
          "nullable": true
        }
      },
      "parents": ["academic_encounters"],
      "children": ["test_questions", "test_attempts"]
    },
    "test_questions": {
      "entity_type": "assessment_item",
      "purpose": "Banco de preguntas de un test.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "test_id",
          "references": "encounter_tests.id",
          "constraint_name": "test_questions_test_id_fkey"
        }
      ],
      "columns": {
        "id": {
          "type": "bigint",
          "nullable": false,
          "default": "nextval('test_questions_id_seq')",
          "is_primary_key": true
        },
        "test_id": {
          "type": "bigint",
          "nullable": false,
          "is_foreign_key": true,
          "references": "encounter_tests.id"
        },
        "question_order": {
          "type": "integer",
          "nullable": true,
          "checks": ["question_order IS NULL OR question_order >= 1"]
        },
        "question_text": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(question_text) <> ''"]
        },
        "option_a": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(option_a) <> ''"]
        },
        "option_b": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(option_b) <> ''"]
        },
        "option_c": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(option_c) <> ''"]
        },
        "option_d": {
          "type": "text",
          "nullable": false,
          "checks": ["btrim(option_d) <> ''"]
        },
        "correct_option": {
          "type": "char",
          "nullable": false,
          "enum": ["A", "B", "C", "D"]
        },
        "explanation": {
          "type": "text",
          "nullable": true
        },
        "is_active": {
          "type": "boolean",
          "nullable": false,
          "default": true
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["encounter_tests"],
      "children": ["test_attempt_answers"]
    },
    "test_attempts": {
      "entity_type": "assessment_execution",
      "purpose": "Intentos de estudiantes al presentar un test.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "test_id",
          "references": "encounter_tests.id",
          "constraint_name": "test_attempts_test_id_fkey"
        },
        {
          "column": "student_id",
          "references": "profiles.id",
          "constraint_name": "test_attempts_student_id_fkey"
        }
      ],
      "columns": {
        "id": {
          "type": "uuid",
          "nullable": false,
          "default": "gen_random_uuid()",
          "is_primary_key": true
        },
        "test_id": {
          "type": "bigint",
          "nullable": false,
          "is_foreign_key": true,
          "references": "encounter_tests.id"
        },
        "student_id": {
          "type": "uuid",
          "nullable": false,
          "is_foreign_key": true,
          "references": "profiles.id"
        },
        "attempt_number": {
          "type": "integer",
          "nullable": false,
          "checks": ["attempt_number >= 1"]
        },
        "status": {
          "type": "text",
          "nullable": false,
          "default": "in_progress",
          "enum": ["in_progress", "submitted", "expired", "cancelled"]
        },
        "started_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "submitted_at": {
          "type": "timestamptz",
          "nullable": true
        },
        "expires_at": {
          "type": "timestamptz",
          "nullable": false
        },
        "duration_minutes": {
          "type": "integer",
          "nullable": false,
          "checks": ["duration_minutes >= 0"]
        },
        "total_questions": {
          "type": "integer",
          "nullable": false,
          "default": 20,
          "checks": ["total_questions >= 0"]
        },
        "correct_count": {
          "type": "integer",
          "nullable": false,
          "default": 0,
          "checks": ["correct_count >= 0"]
        },
        "incorrect_count": {
          "type": "integer",
          "nullable": false,
          "default": 0,
          "checks": ["incorrect_count >= 0"]
        },
        "unanswered_count": {
          "type": "integer",
          "nullable": false,
          "default": 0,
          "checks": ["unanswered_count >= 0"]
        },
        "score": {
          "type": "numeric",
          "nullable": false,
          "default": 0,
          "checks": ["score >= 0"]
        },
        "access_granted": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "score_percent": {
          "type": "numeric",
          "nullable": false,
          "default": 0,
          "checks": ["score_percent >= 0", "score_percent <= 100"]
        },
        "score_points": {
          "type": "numeric",
          "nullable": false,
          "default": 0,
          "checks": ["score_points >= 0"]
        }
      },
      "parents": ["encounter_tests", "profiles"],
      "children": ["test_attempt_answers"]
    },
    "test_attempt_answers": {
      "entity_type": "assessment_response",
      "purpose": "Respuesta individual de una pregunta dentro de un intento.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "attempt_id",
          "references": "test_attempts.id",
          "constraint_name": "test_attempt_answers_attempt_id_fkey"
        },
        {
          "column": "question_id",
          "references": "test_questions.id",
          "constraint_name": "test_attempt_answers_question_id_fkey"
        }
      ],
      "columns": {
        "id": {
          "type": "bigint",
          "nullable": false,
          "default": "nextval('test_attempt_answers_id_seq')",
          "is_primary_key": true
        },
        "attempt_id": {
          "type": "uuid",
          "nullable": false,
          "is_foreign_key": true,
          "references": "test_attempts.id"
        },
        "question_id": {
          "type": "bigint",
          "nullable": false,
          "is_foreign_key": true,
          "references": "test_questions.id"
        },
        "question_position": {
          "type": "integer",
          "nullable": false,
          "checks": ["question_position >= 1"]
        },
        "selected_option": {
          "type": "char",
          "nullable": true,
          "enum": ["A", "B", "C", "D"]
        },
        "correct_option": {
          "type": "char",
          "nullable": false,
          "enum": ["A", "B", "C", "D"]
        },
        "is_correct": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["test_attempts", "test_questions"]
    },
    "student_encounter_progress": {
      "entity_type": "progress_tracking",
      "purpose": "Seguimiento del progreso de un estudiante en un encuentro.",
      "primary_key": ["id"],
      "foreign_keys": [
        {
          "column": "student_id",
          "references": "profiles.id",
          "constraint_name": "student_encounter_progress_student_fk"
        },
        {
          "column": "encounter_id",
          "references": "academic_encounters.id",
          "constraint_name": "student_encounter_progress_encounter_fk"
        }
      ],
      "columns": {
        "id": {
          "type": "uuid",
          "nullable": false,
          "default": "gen_random_uuid()",
          "is_primary_key": true
        },
        "student_id": {
          "type": "uuid",
          "nullable": false,
          "is_foreign_key": true,
          "references": "profiles.id"
        },
        "encounter_id": {
          "type": "integer",
          "nullable": false,
          "is_foreign_key": true,
          "references": "academic_encounters.id"
        },
        "status": {
          "type": "text",
          "nullable": false,
          "default": "locked",
          "enum": ["locked", "available", "in_progress", "completed"]
        },
        "is_available": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "first_opened_at": {
          "type": "timestamptz",
          "nullable": true
        },
        "completed_at": {
          "type": "timestamptz",
          "nullable": true
        },
        "last_accessed_at": {
          "type": "timestamptz",
          "nullable": true
        },
        "progress_percent": {
          "type": "numeric",
          "nullable": false,
          "default": 0,
          "checks": ["progress_percent >= 0", "progress_percent <= 100"]
        },
        "resources_viewed": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "practice_completed": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "test_completed": {
          "type": "boolean",
          "nullable": false,
          "default": false
        },
        "created_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        },
        "updated_at": {
          "type": "timestamptz",
          "nullable": false,
          "default": "now()"
        }
      },
      "parents": ["profiles", "academic_encounters"]
    }
  },
  "relationship_summary": [
    {
      "from": "academic_components",
      "to": "academic_units",
      "type": "one_to_many"
    },
    {
      "from": "academic_units",
      "to": "academic_encounters",
      "type": "one_to_many"
    },
    {
      "from": "academic_encounters",
      "to": "encounter_resources",
      "type": "one_to_many"
    },
    {
      "from": "academic_encounters",
      "to": "encounter_submissions",
      "type": "one_to_many"
    },
    {
      "from": "academic_encounters",
      "to": "encounter_tests",
      "type": "one_to_one"
    },
    {
      "from": "encounter_tests",
      "to": "test_questions",
      "type": "one_to_many"
    },
    {
      "from": "encounter_tests",
      "to": "test_attempts",
      "type": "one_to_many"
    },
    {
      "from": "test_attempts",
      "to": "test_attempt_answers",
      "type": "one_to_many"
    },
    {
      "from": "test_questions",
      "to": "test_attempt_answers",
      "type": "one_to_many"
    },
    {
      "from": "profiles",
      "to": "encounter_submissions",
      "type": "one_to_many"
    },
    {
      "from": "profiles",
      "to": "test_attempts",
      "type": "one_to_many"
    },
    {
      "from": "profiles",
      "to": "student_encounter_progress",
      "type": "one_to_many"
    },
    {
      "from": "academic_encounters",
      "to": "student_encounter_progress",
      "type": "one_to_many"
    }
  ],
  "enums": {
    "profiles.rol": ["student", "teacher", "admin"],
    "profiles.turno": ["diario", "sabatino", "dominical"],
    "encounter_resources.resource_type": ["pdf", "video", "link", "document", "practice_guide", "form"],
    "encounter_submissions.submission_type": ["file", "link"],
    "encounter_submissions.status": ["submitted", "reviewed", "returned"],
    "student_encounter_progress.status": ["locked", "available", "in_progress", "completed"],
    "test_attempts.status": ["in_progress", "submitted", "expired", "cancelled"],
    "test_questions.correct_option": ["A", "B", "C", "D"],
    "test_attempt_answers.selected_option": ["A", "B", "C", "D"],
    "test_attempt_answers.correct_option": ["A", "B", "C", "D"]
  }
}


//*JSON semántico recomendado para IA*//
{
  "system_name": "academic_platform",
  "business_domain": "educacion_superior",
  "core_flow": [
    "Un usuario se autentica mediante auth.users",
    "Se crea o consulta su perfil en profiles",
    "El estudiante pertenece a una carrera, grupo y turno",
    "El sistema organiza el contenido por component -> unit -> encounter",
    "Cada encounter puede tener recursos",
    "Cada encounter puede tener una entrega",
    "Cada encounter puede tener un test",
    "Cada test tiene preguntas",
    "Cada estudiante realiza intentos del test",
    "Cada intento guarda respuestas individuales",
    "El sistema registra el progreso del estudiante por encuentro"
  ],
  "main_entities": {
    "academic_components": "Asignaturas o componentes académicos raíz",
    "academic_units": "Unidades temáticas de cada componente",
    "academic_encounters": "Sesiones o encuentros de aprendizaje",
    "encounter_resources": "Materiales didácticos del encuentro",
    "encounter_submissions": "Entregas realizadas por estudiantes",
    "encounter_tests": "Evaluación del encuentro",
    "test_questions": "Preguntas que forman el banco del test",
    "test_attempts": "Intentos del estudiante al presentar el test",
    "test_attempt_answers": "Respuestas por pregunta dentro del intento",
    "student_encounter_progress": "Seguimiento del avance del estudiante",
    "profiles": "Perfil académico del usuario autenticado"
  },
  "business_rules": [
    "Un componente puede tener muchas unidades",
    "Una unidad puede tener muchos encuentros",
    "Un encuentro puede tener muchos recursos",
    "Un encuentro puede tener muchas entregas de distintos estudiantes",
    "Un encuentro solo puede tener un test",
    "Un test puede tener muchas preguntas",
    "Un estudiante puede realizar varios intentos según allowed_attempts",
    "Cada intento pertenece a un estudiante y a un test",
    "Cada respuesta pertenece a un intento y a una pregunta",
    "El progreso del estudiante se controla por encuentro"
  ],
  "critical_paths": {
    "student_registration_and_access": [
      "auth.users",
      "profiles"
    ],
    "content_navigation": [
      "academic_components",
      "academic_units",
      "academic_encounters",
      "encounter_resources"
    ],
    "assessment_flow": [
      "academic_encounters",
      "encounter_tests",
      "test_questions",
      "test_attempts",
      "test_attempt_answers"
    ],
    "student_progress_flow": [
      "profiles",
      "academic_encounters",
      "student_encounter_progress"
    ],
    "submission_flow": [
      "profiles",
      "academic_encounters",
      "encounter_submissions"
    ]
  },
  "possible_ai_use_cases": [
    "Generar CRUD backend",
    "Construir tipos TypeScript",
    "Crear validaciones Zod/Yup",
    "Diseñar APIs REST o RPC",
    "Generar documentación técnica",
    "Detectar inconsistencias entre frontend y base de datos",
    "Analizar riesgos funcionales y de integridad",
    "Mapear dependencias críticas del sistema"
  ]
}