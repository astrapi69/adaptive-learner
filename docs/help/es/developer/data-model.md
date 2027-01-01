# Modelo de datos

> Generado por `scripts/generate_er_diagrams.py` a partir de los modelos SQLAlchemy (`backend/app/models/__init__.py`), el esquema Dexie (`frontend/src/storage/dexie/db.ts`, formas de fila en `db-rows.ts`) y la asignación de áreas `scripts/data_model_areas.yaml`. No editar a mano: cambia una fuente o la asignación y ejecuta `make sync-data-model`. `make sync-data-model-check` falla cuando esta página está desactualizada, cuando una tabla o un almacén se queda sin área y cuando un campo `*_id` no remite a nada.

La app guarda sus datos en una de dos bases de datos: la del servidor (SQLAlchemy sobre SQLite) o, en modo navegador, la del navegador (Dexie sobre IndexedDB). La [capa de almacenamiento](storage-layer.md) decide con cuál habla una página. Cada área de abajo muestra ambas.

Base de datos del servidor: 35 tablas, 47 claves foráneas. Base de datos del navegador: 40 almacenes, versión 36 del esquema Dexie.

## Cómo leer los diagramas

- Una entidad con atributos pertenece al área. Una entidad sin atributos pertenece a otra área: marca dónde una relación sale del área, y sus atributos están en el diagrama de esa área.
- Una línea continua es una clave foránea declarada en la base de datos del servidor. Una línea discontinua es una referencia por convención que registra el archivo de asignación; la base de datos del navegador no declara claves foráneas.
- `PK` clave primaria, `FK` clave foránea, `UK` única. En los diagramas del navegador, el comentario entre comillas enumera las entradas de índice de Dexie que contienen el campo.
- Los tipos del servidor son los tipos de columna de SQLAlchemy; los del navegador proceden de las formas de fila de TypeScript. Los nombres de tablas, almacenes y campos son identificadores y se quedan como en el código.

## Áreas

Los dos mapas muestran cómo se conectan las áreas. Una flecha va de un área cuyas entidades hacen referencia a otra área hacia esa área; su número cuenta las relaciones entre ambas. Una relación dentro de un área aparece solo en el diagrama de esa área. En la tabla de abajo, cada área enlaza con su sección.

### Base de datos del servidor

```mermaid
flowchart TB
    accTitle: Modelo de datos, mapa de áreas: base de datos del servidor
    accDescr: Áreas: Cuenta y configuración, Proyectos de aprendizaje, Sesiones, Progreso, Contenido, Gamificación, Importación, IA. Relaciones: Proyectos de aprendizaje → Cuenta y configuración (3), Sesiones → Proyectos de aprendizaje (1), Sesiones → Importación (1), Progreso → Cuenta y configuración (6), Progreso → Proyectos de aprendizaje (2), Progreso → Sesiones (1), Contenido → Cuenta y configuración (1), Contenido → Importación (1), Gamificación → Cuenta y configuración (5), Importación → Cuenta y configuración (1), Importación → Proyectos de aprendizaje (1), IA → Cuenta y configuración (2), IA → Proyectos de aprendizaje (2), IA → Sesiones (2), IA → Importación (1).
    area_account["Cuenta y configuración"]
    area_projects["Proyectos de aprendizaje"]
    area_sessions["Sesiones"]
    area_progress["Progreso"]
    area_content["Contenido"]
    area_gamification["Gamificación"]
    area_import["Importación"]
    area_ai["IA"]
    area_projects -->|3| area_account
    area_sessions -->|1| area_projects
    area_sessions -->|1| area_import
    area_progress -->|6| area_account
    area_progress -->|2| area_projects
    area_progress -->|1| area_sessions
    area_content -->|1| area_account
    area_content -->|1| area_import
    area_gamification -->|5| area_account
    area_import -->|1| area_account
    area_import -->|1| area_projects
    area_ai -->|2| area_account
    area_ai -->|2| area_projects
    area_ai -->|2| area_sessions
    area_ai -->|1| area_import
```

### Base de datos del navegador

```mermaid
flowchart TB
    accTitle: Modelo de datos, mapa de áreas: base de datos del navegador
    accDescr: Áreas: Cuenta y configuración, Proyectos de aprendizaje, Sesiones, Progreso, Contenido, Gamificación, Importación, IA. Relaciones: Proyectos de aprendizaje → Cuenta y configuración (3), Sesiones → Proyectos de aprendizaje (1), Sesiones → Importación (1), Progreso → Cuenta y configuración (6), Progreso → Proyectos de aprendizaje (2), Progreso → Sesiones (2), Contenido → Cuenta y configuración (1), Contenido → Importación (1), Gamificación → Cuenta y configuración (5), Importación → Cuenta y configuración (1), Importación → Proyectos de aprendizaje (1), IA → Cuenta y configuración (2), IA → Proyectos de aprendizaje (2), IA → Sesiones (2), IA → Importación (1).
    area_account["Cuenta y configuración"]
    area_projects["Proyectos de aprendizaje"]
    area_sessions["Sesiones"]
    area_progress["Progreso"]
    area_content["Contenido"]
    area_gamification["Gamificación"]
    area_import["Importación"]
    area_ai["IA"]
    area_projects -->|3| area_account
    area_sessions -->|1| area_projects
    area_sessions -->|1| area_import
    area_progress -->|6| area_account
    area_progress -->|2| area_projects
    area_progress -->|2| area_sessions
    area_content -->|1| area_account
    area_content -->|1| area_import
    area_gamification -->|5| area_account
    area_import -->|1| area_account
    area_import -->|1| area_projects
    area_ai -->|2| area_account
    area_ai -->|2| area_projects
    area_ai -->|2| area_sessions
    area_ai -->|1| area_import
```

| Área | Tablas del servidor | Almacenes del navegador |
|---|---|---|
| [Cuenta y configuración](#area-account) | 3 | 5 |
| [Proyectos de aprendizaje](#area-projects) | 6 | 6 |
| [Sesiones](#area-sessions) | 5 | 5 |
| [Progreso](#area-progress) | 8 | 8 |
| [Contenido](#area-content) | 3 | 5 |
| [Gamificación](#area-gamification) | 6 | 6 |
| [Importación](#area-import) | 2 | 2 |
| [IA](#area-ai) | 2 | 3 |

## Cuenta y configuración {#area-account}

El usuario, su configuración con las claves de API y la caché de reversión de claves de API que funcionan; en el navegador, además, la configuración de los plugins y los datos de usuario locales del dispositivo.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Cuenta y configuración: base de datos del servidor
    accDescr: Tablas del área Cuenta y configuración: users, user_settings, api_key_backups. Relaciones: anki_card_suggestions.user_id → users, api_key_backups.user_id → users, curriculums.user_id → users, due_reviews.user_id → users, element_errors.user_id → users, imported_conversations.user_id → users, learning_profiles.user_id → users, learning_projects.user_id → users, lesson_progress.user_id → users, review_runs.user_id → users, set_runs.user_id → users, speech_recordings.user_id → users, study_questions.user_id → users, tags.user_id → users, user_badges.user_id → users, user_missions.user_id → users, user_settings.user_id → users, user_streaks.user_id → users, user_xp.user_id → users, xp_purchases.user_id → users.
    users {
        String id PK
        String name
        String email UK
        String language
        DateTime created_at
        DateTime updated_at
    }
    user_settings {
        String id PK
        String user_id FK, UK
        String active_provider
        Text api_key_anthropic
        Text api_key_openai
        Text api_key_gemini
        Text api_key_perplexity
        String model_override_anthropic
        String model_override_openai
        String model_override_gemini
        String model_override_perplexity
        Text avatar
        DateTime created_at
        DateTime updated_at
    }
    api_key_backups {
        String id PK
        String user_id FK
        String provider
        Text encrypted_key
        DateTime tested_at
        Boolean works
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ anki_card_suggestions : "user_id"
    users ||--o{ api_key_backups : "user_id"
    users ||--o{ curriculums : "user_id"
    users ||--o{ due_reviews : "user_id"
    users ||--o{ element_errors : "user_id"
    users ||--o{ imported_conversations : "user_id"
    users ||--o{ learning_profiles : "user_id"
    users ||--o{ learning_projects : "user_id"
    users ||--o{ lesson_progress : "user_id"
    users ||--o{ review_runs : "user_id"
    users ||--o{ set_runs : "user_id"
    users ||--o{ speech_recordings : "user_id"
    users ||--o{ study_questions : "user_id"
    users ||--o{ tags : "user_id"
    users ||--o{ user_badges : "user_id"
    users ||--o{ user_missions : "user_id"
    users ||--o| user_settings : "user_id"
    users ||--o| user_streaks : "user_id"
    users ||--o| user_xp : "user_id"
    users ||--o{ xp_purchases : "user_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Cuenta y configuración: base de datos del navegador
    accDescr: Almacenes del área Cuenta y configuración: users, userSettings, apiKeyBackups, pluginSettings, userData. Relaciones: userSettings.user_id → users, apiKeyBackups.user_id → users, learningProjects.user_id → users, learningProfiles.user_id → users, tags.user_id → users, lessonProgress.user_id → users, elementErrors.user_id → users, setRuns.user_id → users, speechRecordings.user_id → users, dueReviews.user_id → users, reviewRuns.user_id → users, curricula.user_id → users, userXp.user_id → users, xpPurchases.user_id → users, userBadges.user_id → users, userStreaks.user_id → users, userMissions.user_id → users, importedConversations.user_id → users, ankiCards.user_id → users, studyQuestions.user_id → users.
    users {
        string id PK
        string name
        string email "email"
        string language
        string created_at
        string updated_at
    }
    userSettings {
        string id PK
        string user_id UK "&user_id"
        string language
        AIProvider active_provider
        string api_key_anthropic
        string api_key_openai
        string api_key_gemini
        string api_key_perplexity
        string model_override_anthropic
        string model_override_openai
        string model_override_gemini
        string model_override_perplexity
        string avatar
        string created_at
        string updated_at
    }
    apiKeyBackups {
        string id PK
        string user_id "user_id"
        AIProvider provider "provider"
        string key
        string tested_at
        boolean works
    }
    pluginSettings {
        string name PK
        Record settings
        string updated_at
    }
    userData {
        string key PK
        string value
    }
    users ||..o| userSettings : "user_id"
    users ||..o{ apiKeyBackups : "user_id"
    users ||..o{ learningProjects : "user_id"
    users ||..o{ learningProfiles : "user_id"
    users ||..o{ tags : "user_id"
    users ||..o{ lessonProgress : "user_id"
    users ||..o{ elementErrors : "user_id"
    users ||..o{ setRuns : "user_id"
    users ||..o{ speechRecordings : "user_id"
    users ||..o{ dueReviews : "user_id"
    users ||..o{ reviewRuns : "user_id"
    users ||..o{ curricula : "user_id"
    users ||..o| userXp : "user_id"
    users ||..o{ xpPurchases : "user_id"
    users ||..o{ userBadges : "user_id"
    users ||..o| userStreaks : "user_id"
    users ||..o{ userMissions : "user_id"
    users ||..o{ importedConversations : "user_id"
    users ||..o{ ankiCards : "user_id"
    users ||..o{ studyQuestions : "user_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `users` | `users` |
| `user_settings` | `userSettings` |
| `api_key_backups` | `apiKeyBackups` |
| - | `pluginSettings` |
| - | `userData` |

## Proyectos de aprendizaje {#area-projects}

Un proyecto de aprendizaje con el perfil de aprendizaje de la evaluación, y las materias y etiquetas que clasifican los proyectos.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Proyectos de aprendizaje: base de datos del servidor
    accDescr: Tablas del área Proyectos de aprendizaje: learning_projects, learning_profiles, subjects, tags, project_subjects, project_tags. Relaciones: anki_card_suggestions.project_id → learning_projects, imported_conversations.project_id → learning_projects, learning_profiles.user_id → users, learning_profiles.project_id → learning_projects, learning_projects.user_id → users, learning_sessions.project_id → learning_projects, method_switches.project_id → learning_projects, progress_commits.project_id → learning_projects, project_subjects.project_id → learning_projects, project_subjects.subject_id → subjects, project_tags.project_id → learning_projects, project_tags.tag_id → tags, study_questions.project_id → learning_projects, subjects.parent_id → subjects, tags.user_id → users.
    learning_projects {
        String id PK
        String user_id FK
        String topic
        Text goal
        String timeframe
        Integer daily_minutes
        Text current_problem
        Boolean active
        String kind
        DateTime created_at
        DateTime updated_at
    }
    learning_profiles {
        String id PK
        String user_id FK
        String project_id FK
        Float deductive
        Float inductive
        Float error_based
        Float dialogic
        Float contextual
        Float ai_adaptive
        DateTime assessed_at
        Integer version
    }
    subjects {
        String id PK
        String parent_id FK
        String name
        Text description
        String icon
        DateTime created_at
        DateTime updated_at
    }
    tags {
        String id PK
        String user_id FK
        String name
        String color
        DateTime created_at
    }
    project_subjects {
        String id PK
        String project_id FK
        String subject_id FK
        DateTime created_at
    }
    project_tags {
        String id PK
        String project_id FK
        String tag_id FK
        DateTime created_at
    }
    learning_projects |o--o{ anki_card_suggestions : "project_id"
    learning_projects |o--o{ imported_conversations : "project_id"
    users ||--o{ learning_profiles : "user_id"
    learning_projects ||--o{ learning_profiles : "project_id"
    users ||--o{ learning_projects : "user_id"
    learning_projects ||--o{ learning_sessions : "project_id"
    learning_projects ||--o{ method_switches : "project_id"
    learning_projects ||--o{ progress_commits : "project_id"
    learning_projects ||--o{ project_subjects : "project_id"
    subjects ||--o{ project_subjects : "subject_id"
    learning_projects ||--o{ project_tags : "project_id"
    tags ||--o{ project_tags : "tag_id"
    learning_projects ||--o{ study_questions : "project_id"
    subjects |o--o{ subjects : "parent_id"
    users ||--o{ tags : "user_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Proyectos de aprendizaje: base de datos del navegador
    accDescr: Almacenes del área Proyectos de aprendizaje: learningProjects, learningProfiles, subjects, tags, projectSubjects, projectTags. Relaciones: learningProjects.user_id → users, learningProfiles.user_id → users, learningProfiles.project_id → learningProjects, subjects.parent_id → subjects, tags.user_id → users, projectSubjects.project_id → learningProjects, projectSubjects.subject_id → subjects, projectTags.project_id → learningProjects, projectTags.tag_id → tags, learningSessions.project_id → learningProjects, progressCommits.project_id → learningProjects, methodSwitches.project_id → learningProjects, importedConversations.project_id → learningProjects, ankiCards.project_id → learningProjects, studyQuestions.project_id → learningProjects.
    learningProjects {
        string id PK
        string user_id "user_id"
        string topic
        string goal
        string timeframe
        number daily_minutes
        string current_problem
        boolean active "active"
        string kind
        string created_at
        string updated_at
    }
    learningProfiles {
        string id PK
        string user_id "user_id"
        string project_id "project_id"
        number deductive
        number inductive
        number error_based
        number dialogic
        number contextual
        number ai_adaptive
        string assessed_at "assessed_at"
        number version
    }
    subjects {
        string id PK
        string parent_id "parent_id"
        string name "name"
        string description
        string icon
        string created_at
        string updated_at "updated_at"
    }
    tags {
        string id PK
        string user_id "user_id"
        string name "name"
        string color
        string created_at "created_at"
    }
    projectSubjects {
        string id PK
        string project_id "project_id"
        string subject_id "subject_id"
        string created_at "created_at"
    }
    projectTags {
        string id PK
        string project_id "project_id"
        string tag_id "tag_id"
        string created_at "created_at"
    }
    users ||..o{ learningProjects : "user_id"
    users ||..o{ learningProfiles : "user_id"
    learningProjects ||..o{ learningProfiles : "project_id"
    subjects |o..o{ subjects : "parent_id"
    users ||..o{ tags : "user_id"
    learningProjects ||..o{ projectSubjects : "project_id"
    subjects ||..o{ projectSubjects : "subject_id"
    learningProjects ||..o{ projectTags : "project_id"
    tags ||..o{ projectTags : "tag_id"
    learningProjects ||..o{ learningSessions : "project_id"
    learningProjects ||..o{ progressCommits : "project_id"
    learningProjects ||..o{ methodSwitches : "project_id"
    learningProjects |o..o{ importedConversations : "project_id"
    learningProjects |o..o{ ankiCards : "project_id"
    learningProjects ||..o{ studyQuestions : "project_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `learning_projects` | `learningProjects` |
| `learning_profiles` | `learningProfiles` |
| `subjects` | `subjects` |
| `tags` | `tags` |
| `project_subjects` | `projectSubjects` |
| `project_tags` | `projectTags` |

## Sesiones {#area-sessions}

Una sesión de aprendizaje con sus mensajes, valoraciones, notas y evaluaciones de pasos.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Sesiones: base de datos del servidor
    accDescr: Tablas del área Sesiones: learning_sessions, session_messages, session_ratings, session_notes, step_evaluations. Relaciones: anki_card_suggestions.session_id → learning_sessions, learning_sessions.project_id → learning_projects, learning_sessions.imported_conversation_id → imported_conversations, progress_commits.session_id → learning_sessions, session_messages.session_id → learning_sessions, session_notes.session_id → learning_sessions, session_ratings.session_id → learning_sessions, step_evaluations.session_id → learning_sessions, study_questions.session_id → learning_sessions.
    learning_sessions {
        String id PK
        String project_id FK
        String method
        DateTime started_at
        DateTime ended_at
        Integer cycle_step
        String status
        Integer cycle_count
        Text cycle_topics
        String imported_conversation_id FK
    }
    session_messages {
        String id PK
        String session_id FK
        String role
        Text content
        DateTime created_at
    }
    session_ratings {
        String id PK
        String session_id FK
        Integer understanding
        Integer stress
        Integer method_fit
        Text notes
        DateTime created_at
    }
    session_notes {
        String id PK
        String session_id FK
        Text content
        String kind
        DateTime created_at
        DateTime updated_at
    }
    step_evaluations {
        String id PK
        String session_id FK
        Integer from_step
        Integer to_step
        Boolean advance
        Float confidence
        Boolean applied
        Boolean fallback_used
        Text reason
        DateTime evaluated_at
    }
    learning_sessions |o--o{ anki_card_suggestions : "session_id"
    learning_projects ||--o{ learning_sessions : "project_id"
    imported_conversations |o--o{ learning_sessions : "imported_conversation_id"
    learning_sessions ||--o{ progress_commits : "session_id"
    learning_sessions ||--o{ session_messages : "session_id"
    learning_sessions ||--o{ session_notes : "session_id"
    learning_sessions ||--o{ session_ratings : "session_id"
    learning_sessions ||--o{ step_evaluations : "session_id"
    learning_sessions |o--o{ study_questions : "session_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Sesiones: base de datos del navegador
    accDescr: Almacenes del área Sesiones: learningSessions, sessionMessages, sessionRatings, sessionNotes, stepEvaluations. Relaciones: learningSessions.project_id → learningProjects, learningSessions.imported_conversation_id → importedConversations, sessionMessages.session_id → learningSessions, sessionRatings.session_id → learningSessions, sessionNotes.session_id → learningSessions, stepEvaluations.session_id → learningSessions, progressCommits.session_id → learningSessions, methodSwitches.session_id → learningSessions, ankiCards.session_id → learningSessions, studyQuestions.session_id → learningSessions.
    learningSessions {
        string id PK
        string project_id "project_id"
        LearningMethod method
        string started_at "started_at"
        string ended_at
        number cycle_step
        SessionStatus status "status"
        string imported_conversation_id "imported_conversation_id"
    }
    sessionMessages {
        string id PK
        string session_id "session_id"
        MessageRole role
        string content
        string created_at "created_at"
    }
    sessionRatings {
        string id PK
        string session_id "session_id"
        number understanding
        number stress
        number method_fit
        string notes
        string created_at "created_at"
    }
    sessionNotes {
        string id PK
        string session_id "session_id"
        string content
        string kind
        string created_at
        string updated_at "updated_at"
    }
    stepEvaluations {
        string id PK
        string session_id "session_id"
        number from_step
        number to_step
        boolean advance
        boolean applied
        number confidence
        string reason
        boolean fallback_used
        number duration_seconds
        string evaluated_at "evaluated_at"
    }
    learningProjects ||..o{ learningSessions : "project_id"
    importedConversations |o..o{ learningSessions : "imported_conversation_id"
    learningSessions ||..o{ sessionMessages : "session_id"
    learningSessions ||..o{ sessionRatings : "session_id"
    learningSessions ||..o{ sessionNotes : "session_id"
    learningSessions ||..o{ stepEvaluations : "session_id"
    learningSessions ||..o{ progressCommits : "session_id"
    learningSessions |o..o{ methodSwitches : "session_id"
    learningSessions |o..o{ ankiCards : "session_id"
    learningSessions |o..o{ studyQuestions : "session_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `learning_sessions` | `learningSessions` |
| `session_messages` | `sessionMessages` |
| `session_ratings` | `sessionRatings` |
| `session_notes` | `sessionNotes` |
| `step_evaluations` | `stepEvaluations` |

## Progreso {#area-progress}

Commits de progreso y cambios de método de un proyecto, progreso de lecciones en sets de contenido, errores por elemento para la repetición espaciada, pasadas por set, grabaciones de voz y el registro de repasos pendientes con el tiempo de repaso detrás de la cifra de retención.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Progreso: base de datos del servidor
    accDescr: Tablas del área Progreso: progress_commits, method_switches, lesson_progress, element_errors, set_runs, speech_recordings, due_reviews, review_runs. Relaciones: due_reviews.user_id → users, element_errors.user_id → users, lesson_progress.user_id → users, method_switches.project_id → learning_projects, progress_commits.project_id → learning_projects, progress_commits.session_id → learning_sessions, review_runs.user_id → users, set_runs.user_id → users, speech_recordings.user_id → users, element_errors.run_id → set_runs, due_reviews.run_id → set_runs, due_reviews.review_run_id → review_runs.
    progress_commits {
        String id PK
        String project_id FK
        String session_id FK
        String method
        Float understanding
        Float stress
        Float error_rate
        Integer duration_minutes
        DateTime committed_at
    }
    method_switches {
        String id PK
        String project_id FK
        String from_method
        String to_method
        Text reason
        DateTime switched_at
    }
    lesson_progress {
        String id PK
        String user_id FK
        String source
        String set_id
        String lesson_filename
        String status
        String lesson_mode
        Text step_results
        Integer score_correct
        Integer score_total
        Integer time_spent_seconds
        Integer run_time_seconds
        Integer current_step
        DateTime started_at
        DateTime updated_at
        DateTime completed_at
        DateTime paused_at
        DateTime abandoned_at
        Integer attempts
        Integer best_score_correct
        Integer best_score_total
        Text attempt_history
        Text recent_steps
        Integer xp_stars
    }
    element_errors {
        String id PK
        String user_id FK
        Integer run_id
        String set_id
        String lesson_id
        String exercise_id
        String element_key
        String direction
        String element_type
        Text user_answer
        Text correct_answer
        Integer error_count
        Integer correct_streak
        DateTime last_error_at
        DateTime last_attempt_at
        Boolean mastered
        DateTime mastered_at
        Boolean hint_used
        Integer hint_used_count
        Boolean last_attempt_exam
        Integer attempt_count
        Text attempt_history
        DateTime retired_at
        String retired_reason
        DateTime created_at
        DateTime updated_at
    }
    set_runs {
        String id PK
        String user_id FK
        String set_id
        Integer run_id
        String content_version_at_start
        DateTime started_at
        DateTime closed_at
        DateTime updated_at
    }
    speech_recordings {
        String id PK
        String user_id FK
        String source
        String set_id
        String lesson_filename
        String exercise_id
        Text audio_base64
        String mime_type
        Integer duration_ms
        DateTime recorded_at
        DateTime updated_at
    }
    due_reviews {
        String id PK
        String user_id FK
        String set_id
        String set_version
        Integer run_id
        String lesson_id
        String exercise_id
        String exercise_type
        String element_key
        String direction
        String element_type
        String context
        String review_run_id
        DateTime answered_at
        DateTime due_at
        Float interval_days
        Float overdue_days
        Boolean correct
        Boolean hint_used
        Boolean exam
        Boolean prev_hint_used
        Boolean prev_exam
        Integer streak_before
        Integer error_count_before
        Integer attempt_count_before
        Integer lesson_seconds_before
        String app_version
    }
    review_runs {
        String id PK
        String user_id FK
        String set_id
        DateTime started_at
        Integer seconds
        DateTime updated_at
    }
    users ||--o{ due_reviews : "user_id"
    users ||--o{ element_errors : "user_id"
    users ||--o{ lesson_progress : "user_id"
    learning_projects ||--o{ method_switches : "project_id"
    learning_projects ||--o{ progress_commits : "project_id"
    learning_sessions ||--o{ progress_commits : "session_id"
    users ||--o{ review_runs : "user_id"
    users ||--o{ set_runs : "user_id"
    users ||--o{ speech_recordings : "user_id"
    set_runs ||..o{ element_errors : "run_id"
    set_runs ||..o{ due_reviews : "run_id"
    review_runs |o..o{ due_reviews : "review_run_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Progreso: base de datos del navegador
    accDescr: Almacenes del área Progreso: progressCommits, methodSwitches, lessonProgress, elementErrors, setRuns, speechRecordings, dueReviews, reviewRuns. Relaciones: progressCommits.project_id → learningProjects, progressCommits.session_id → learningSessions, methodSwitches.project_id → learningProjects, methodSwitches.session_id → learningSessions, lessonProgress.user_id → users, elementErrors.user_id → users, elementErrors.run_id → setRuns, setRuns.user_id → users, speechRecordings.user_id → users, dueReviews.user_id → users, dueReviews.run_id → setRuns, dueReviews.review_run_id → reviewRuns, reviewRuns.user_id → users.
    progressCommits {
        string id PK
        string project_id "project_id"
        string session_id "session_id"
        LearningMethod method
        number understanding
        number stress
        number error_rate
        number duration_minutes
        string committed_at "committed_at"
    }
    methodSwitches {
        string id PK
        string project_id "project_id"
        string session_id
        LearningMethod from_method
        LearningMethod to_method
        string reason
        string switched_at "switched_at"
    }
    lessonProgress {
        string id PK
        string user_id "user_id"
        string source
        string set_id "set_id"
        string lesson_filename
        string status "status"
        string lesson_mode
        Record step_results
        number score_correct
        number score_total
        number time_spent_seconds
        number run_time_seconds
        number current_step
        string started_at
        string updated_at "updated_at"
        string completed_at
        string paused_at
        string abandoned_at
        number attempts
        number best_score_correct
        number best_score_total
        object[] attempt_history
        LessonStepEventStored[] recent_steps
        number xp_stars
    }
    elementErrors {
        string id PK
        string user_id "user_id, [user_id+set_id]"
        number run_id
        string set_id "[user_id+set_id]"
        string lesson_id
        string exercise_id
        string element_key
        string direction
        string element_type
        string user_answer
        string correct_answer
        number error_count
        number correct_streak
        string last_error_at
        string last_attempt_at
        boolean mastered "mastered"
        string mastered_at
        boolean hint_used
        number hint_used_count
        boolean last_attempt_exam
        number attempt_count
        AttemptRecord[] attempt_history
        string retired_at
        string retired_reason
        string created_at
        string updated_at "updated_at"
    }
    setRuns {
        string id PK
        string user_id "user_id, [user_id+set_id]"
        string set_id "[user_id+set_id]"
        number run_id
        string content_version_at_start
        string started_at
        string closed_at
        string updated_at
    }
    speechRecordings {
        string id PK
        string user_id "user_id"
        string source
        string set_id "set_id"
        string lesson_filename "lesson_filename"
        string exercise_id
        string audio_base64
        string mime_type
        number duration_ms
        string recorded_at "recorded_at"
        string updated_at
    }
    dueReviews {
        string id PK
        string user_id "user_id, [user_id+answered_at]"
        string set_id
        string set_version
        number run_id
        string lesson_id
        string exercise_id
        string exercise_type
        string element_key
        string direction
        string element_type
        string context
        string review_run_id
        string answered_at "[user_id+answered_at]"
        string due_at
        number interval_days
        number overdue_days
        boolean correct
        boolean hint_used
        boolean exam
        boolean prev_hint_used
        boolean prev_exam
        number streak_before
        number error_count_before
        number attempt_count_before
        number lesson_seconds_before
        string app_version
    }
    reviewRuns {
        string id PK
        string user_id "user_id"
        string set_id
        string started_at
        number seconds
        string updated_at
    }
    learningProjects ||..o{ progressCommits : "project_id"
    learningSessions ||..o{ progressCommits : "session_id"
    learningProjects ||..o{ methodSwitches : "project_id"
    learningSessions |o..o{ methodSwitches : "session_id"
    users ||..o{ lessonProgress : "user_id"
    users ||..o{ elementErrors : "user_id"
    setRuns |o..o{ elementErrors : "run_id"
    users ||..o{ setRuns : "user_id"
    users ||..o{ speechRecordings : "user_id"
    users ||..o{ dueReviews : "user_id"
    setRuns ||..o{ dueReviews : "run_id"
    reviewRuns |o..o{ dueReviews : "review_run_id"
    users ||..o{ reviewRuns : "user_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `progress_commits` | `progressCommits` |
| `method_switches` | `methodSwitches` |
| `lesson_progress` | `lessonProgress` |
| `element_errors` | `elementErrors` |
| `set_runs` | `setRuns` |
| `speech_recordings` | `speechRecordings` |
| `due_reviews` | `dueReviews` |
| `review_runs` | `reviewRuns` |

## Contenido {#area-content}

Currículos con sus temas y lecciones; en el navegador, además, la caché de los sets de contenido descargados y sus archivos.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Contenido: base de datos del servidor
    accDescr: Tablas del área Contenido: curriculums, learning_topics, lessons. Relaciones: curriculums.user_id → users, curriculums.imported_conversation_id → imported_conversations, learning_topics.curriculum_id → curriculums, learning_topics.parent_id → learning_topics, lessons.curriculum_id → curriculums.
    curriculums {
        String id PK
        String user_id FK
        String title
        Text description
        String language
        String imported_conversation_id FK
        DateTime created_at
        DateTime updated_at
    }
    learning_topics {
        String id PK
        String curriculum_id FK
        String parent_id FK
        String title
        Text description
        Integer order_index
        DateTime created_at
        DateTime updated_at
    }
    lessons {
        String id PK
        String curriculum_id FK
        String title
        Text content
        Integer order_index
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ curriculums : "user_id"
    imported_conversations |o--o{ curriculums : "imported_conversation_id"
    curriculums ||--o{ learning_topics : "curriculum_id"
    learning_topics |o--o{ learning_topics : "parent_id"
    curriculums ||--o{ lessons : "curriculum_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Contenido: base de datos del navegador
    accDescr: Almacenes del área Contenido: curricula, learningTopics, lessons, contentSets, contentSetFiles. Relaciones: curricula.user_id → users, curricula.imported_conversation_id → importedConversations, learningTopics.curriculum_id → curricula, learningTopics.parent_id → learningTopics, lessons.curriculum_id → curricula, contentSetFiles.set_pk → contentSets.
    curricula {
        string id PK
        string user_id "user_id"
        string title
        string description
        string language
        string created_at
        string updated_at
        string imported_conversation_id "imported_conversation_id"
    }
    learningTopics {
        string id PK
        string curriculum_id "curriculum_id"
        string parent_id "parent_id"
        string title
        string description
        number order_index "order_index"
        string created_at
        string updated_at
    }
    lessons {
        string id PK
        string curriculum_id "curriculum_id"
        string title
        string content
        number order_index "order_index"
        string created_at
        string updated_at
    }
    contentSets {
        string id PK
        string source "source"
        string branch
        string set_id "set_id"
        string version "version"
        string title
        string title_native
        string language
        string target_language
        string source_language
        string level
        string domain
        number lesson_count
        string description
        string tags
        string cover_image
        string downloaded_at "downloaded_at"
        SetStatus status
        string manifest_yaml
        ContentSetBook book
        SetAttribution attribution
        ContentSetEntry[visibility] visibility
        ContentSetEntry[review_status] review_status
        ContentSetEntry[evaluation] evaluation
    }
    contentSetFiles {
        string id PK
        string set_pk "set_pk"
        string filename "filename"
        string body
        string encoding
    }
    users ||..o{ curricula : "user_id"
    importedConversations |o..o{ curricula : "imported_conversation_id"
    curricula ||..o{ learningTopics : "curriculum_id"
    learningTopics |o..o{ learningTopics : "parent_id"
    curricula ||..o{ lessons : "curriculum_id"
    contentSets ||..o{ contentSetFiles : "set_pk"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `curriculums` | `curricula` |
| `learning_topics` | `learningTopics` |
| `lessons` | `lessons` |
| - | `contentSets` |
| - | `contentSetFiles` |

## Gamificación {#area-gamification}

XP y compras con XP, el catálogo de insignias con las insignias obtenidas, rachas y misiones diarias.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Gamificación: base de datos del servidor
    accDescr: Tablas del área Gamificación: user_xp, xp_purchases, badges, user_badges, user_streaks, user_missions. Relaciones: user_badges.user_id → users, user_badges.badge_id → badges, user_missions.user_id → users, user_streaks.user_id → users, user_xp.user_id → users, xp_purchases.user_id → users.
    user_xp {
        String id PK
        String user_id FK, UK
        Integer total_xp
        Integer level
        DateTime updated_at
    }
    xp_purchases {
        String id PK
        String user_id FK
        String item_kind
        String item_id
        Integer cost
        DateTime purchased_at
    }
    badges {
        String id PK
        String key UK
        String name_key
        String description_key
        String icon
        String category
        String base_tier
        Text tier_thresholds
        DateTime created_at
        DateTime updated_at
    }
    user_badges {
        String id PK
        String user_id FK
        String badge_id FK
        String tier
        DateTime earned_at
        DateTime updated_at
    }
    user_streaks {
        String id PK
        String user_id FK, UK
        Integer freezes_available
        DateTime last_freeze_earned_on
        DateTime last_freeze_used_on
        Boolean weekend_mode
        Integer current_streak_days
        Integer longest_streak_days
        DateTime updated_at
    }
    user_missions {
        String id PK
        String user_id FK
        String template_id
        Date assigned_date
        Integer progress
        Boolean completed
        DateTime completed_at
        Boolean xp_awarded
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ user_badges : "user_id"
    badges ||--o{ user_badges : "badge_id"
    users ||--o{ user_missions : "user_id"
    users ||--o| user_streaks : "user_id"
    users ||--o| user_xp : "user_id"
    users ||--o{ xp_purchases : "user_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Gamificación: base de datos del navegador
    accDescr: Almacenes del área Gamificación: userXp, xpPurchases, badges, userBadges, userStreaks, userMissions. Relaciones: userXp.user_id → users, xpPurchases.user_id → users, userBadges.user_id → users, userBadges.badge_id → badges, userStreaks.user_id → users, userMissions.user_id → users.
    userXp {
        string id PK
        string user_id UK "&user_id"
        number total_xp
        number level
        string updated_at "updated_at"
    }
    xpPurchases {
        string id PK
        string user_id "user_id, &[user_id+item_kind+item_id]"
        string item_kind "&[user_id+item_kind+item_id]"
        string item_id "&[user_id+item_kind+item_id]"
        number cost
        string purchased_at
    }
    badges {
        string id PK
        string key UK "&key"
        string name_key
        string description_key
        string icon
        string category "category"
        string base_tier
        Record tier_thresholds
        string created_at
        string updated_at "updated_at"
    }
    userBadges {
        string id PK
        string user_id "user_id, &[user_id+badge_id]"
        string badge_id "badge_id, &[user_id+badge_id]"
        string tier
        string earned_at "earned_at"
        string updated_at
    }
    userStreaks {
        string id PK
        string user_id UK "&user_id"
        number freezes_available
        string last_freeze_earned_on
        string last_freeze_used_on
        boolean weekend_mode
        number current_streak_days
        number longest_streak_days
        string updated_at "updated_at"
    }
    userMissions {
        string id PK
        string user_id "user_id, [user_id+assigned_date]"
        string template_id "template_id"
        string assigned_date "[user_id+assigned_date], assigned_date"
        number progress
        boolean completed
        string completed_at
        boolean xp_awarded
        string created_at
        string updated_at
    }
    users ||..o| userXp : "user_id"
    users ||..o{ xpPurchases : "user_id"
    users ||..o{ userBadges : "user_id"
    badges ||..o{ userBadges : "badge_id"
    users ||..o| userStreaks : "user_id"
    users ||..o{ userMissions : "user_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `user_xp` | `userXp` |
| `xp_purchases` | `xpPurchases` |
| `badges` | `badges` |
| `user_badges` | `userBadges` |
| `user_streaks` | `userStreaks` |
| `user_missions` | `userMissions` |

## Importación {#area-import}

Conversaciones de chat importadas y sus mensajes.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Importación: base de datos del servidor
    accDescr: Tablas del área Importación: imported_conversations, imported_messages. Relaciones: anki_card_suggestions.conversation_id → imported_conversations, curriculums.imported_conversation_id → imported_conversations, imported_conversations.user_id → users, imported_conversations.project_id → learning_projects, imported_messages.conversation_id → imported_conversations, learning_sessions.imported_conversation_id → imported_conversations.
    imported_conversations {
        String id PK
        String user_id FK
        String project_id FK
        String source
        String title
        Integer message_count
        DateTime imported_at
        Boolean analyzed
        Text analysis_result
        String topic_tag
        String model
        DateTime source_created_at
        String content_hash
        String source_language
        String target_language
    }
    imported_messages {
        String id PK
        String conversation_id FK
        String role
        Text content
        DateTime timestamp
        Integer order_index
        DateTime created_at
    }
    imported_conversations |o--o{ anki_card_suggestions : "conversation_id"
    imported_conversations |o--o{ curriculums : "imported_conversation_id"
    users ||--o{ imported_conversations : "user_id"
    learning_projects |o--o{ imported_conversations : "project_id"
    imported_conversations ||--o{ imported_messages : "conversation_id"
    imported_conversations |o--o{ learning_sessions : "imported_conversation_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, Importación: base de datos del navegador
    accDescr: Almacenes del área Importación: importedConversations, importedMessages. Relaciones: learningSessions.imported_conversation_id → importedConversations, curricula.imported_conversation_id → importedConversations, importedConversations.user_id → users, importedConversations.project_id → learningProjects, importedMessages.conversation_id → importedConversations, ankiCards.conversation_id → importedConversations.
    importedConversations {
        string id PK
        string user_id "user_id"
        string project_id "project_id"
        string source "source"
        string title
        number message_count
        string imported_at "imported_at"
        boolean analyzed "analyzed"
        Record analysis_result
        string topic_tag
        string model
        string source_created_at
        string content_hash "content_hash"
        string source_language
        string target_language
    }
    importedMessages {
        string id PK
        string conversation_id "conversation_id"
        MessageRole role
        string content
        string timestamp
        number order_index
        string created_at "created_at"
    }
    importedConversations |o..o{ learningSessions : "imported_conversation_id"
    importedConversations |o..o{ curricula : "imported_conversation_id"
    users ||..o{ importedConversations : "user_id"
    learningProjects |o..o{ importedConversations : "project_id"
    importedConversations ||..o{ importedMessages : "conversation_id"
    importedConversations |o..o{ ankiCards : "conversation_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `imported_conversations` | `importedConversations` |
| `imported_messages` | `importedMessages` |

## IA {#area-ai}

Sugerencias de tarjetas Anki y preguntas de estudio generadas con IA; en el navegador, además, los informes en caché de la verificación de contenido con IA.

### Base de datos del servidor

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, IA: base de datos del servidor
    accDescr: Tablas del área IA: anki_card_suggestions, study_questions. Relaciones: anki_card_suggestions.user_id → users, anki_card_suggestions.session_id → learning_sessions, anki_card_suggestions.conversation_id → imported_conversations, anki_card_suggestions.project_id → learning_projects, study_questions.user_id → users, study_questions.project_id → learning_projects, study_questions.session_id → learning_sessions.
    anki_card_suggestions {
        String id PK
        String user_id FK
        String session_id FK
        String conversation_id FK
        String project_id FK
        String card_type
        Text front
        Text back
        Text tags
        Boolean accepted
        Boolean rejected
        DateTime exported_at
        DateTime created_at
        DateTime updated_at
    }
    study_questions {
        String id PK
        String user_id FK
        String project_id FK
        String session_id FK
        Text question
        Text expected_answer
        String question_type
        String difficulty
        String topic
        Boolean edited
        DateTime created_at
        DateTime updated_at
    }
    users ||--o{ anki_card_suggestions : "user_id"
    learning_sessions |o--o{ anki_card_suggestions : "session_id"
    imported_conversations |o--o{ anki_card_suggestions : "conversation_id"
    learning_projects |o--o{ anki_card_suggestions : "project_id"
    users ||--o{ study_questions : "user_id"
    learning_projects ||--o{ study_questions : "project_id"
    learning_sessions |o--o{ study_questions : "session_id"
```

</div>

### Base de datos del navegador

<div class="diagram-viewer" markdown>

```mermaid
---
config:
  er:
    useMaxWidth: false
---
erDiagram
    accTitle: Modelo de datos, IA: base de datos del navegador
    accDescr: Almacenes del área IA: ankiCards, studyQuestions, aiValidationResults. Relaciones: ankiCards.user_id → users, ankiCards.session_id → learningSessions, ankiCards.conversation_id → importedConversations, ankiCards.project_id → learningProjects, studyQuestions.user_id → users, studyQuestions.project_id → learningProjects, studyQuestions.session_id → learningSessions.
    ankiCards {
        string id PK
        string user_id "user_id"
        string session_id "session_id"
        string conversation_id "conversation_id"
        string project_id "project_id"
        string card_type
        string front
        string back
        string tags
        boolean accepted
        boolean rejected
        string exported_at
        string created_at
        string updated_at "updated_at"
    }
    studyQuestions {
        string id PK
        string user_id "user_id"
        string project_id "project_id"
        string session_id "session_id"
        string question
        string expected_answer
        string question_type
        string difficulty
        string topic
        boolean edited
        string created_at
        string updated_at "updated_at"
    }
    aiValidationResults {
        string id PK
        string source
        string set_id "set_id"
        string set_version
        string content_hash
        ValidationResult[] results
        string[] response_ids
        string provider
        string model
        number card_count
        number issue_count
        string checked_at "checked_at"
        AiValidationSignature signature
    }
    users ||..o{ ankiCards : "user_id"
    learningSessions |o..o{ ankiCards : "session_id"
    importedConversations |o..o{ ankiCards : "conversation_id"
    learningProjects |o..o{ ankiCards : "project_id"
    users ||..o{ studyQuestions : "user_id"
    learningProjects ||..o{ studyQuestions : "project_id"
    learningSessions |o..o{ studyQuestions : "session_id"
```

</div>

| Tabla del servidor | Almacén del navegador |
|---|---|
| `anki_card_suggestions` | `ankiCards` |
| `study_questions` | `studyQuestions` |
| - | `aiValidationResults` |

## Campos que resuelve el archivo de asignación

La base de datos del navegador no declara claves foráneas, y algunas columnas del servidor tampoco las tienen. El archivo de asignación resuelve cada uno de esos campos `*_id`: como referencia (una línea discontinua arriba), como algo que está fuera de la base de datos o como identificador que no remite a nada. Aquí aparecen los campos para los que da un motivo; los motivos proceden literalmente del archivo de asignación y quedan en inglés.

| Base de datos | Campo | Resuelto como | Motivo |
|---|---|---|---|
| servidor | `due_reviews.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| servidor | `due_reviews.lesson_id` | fuera de la base de datos | id of a lesson inside a content set, referenced by its string id |
| servidor | `due_reviews.review_run_id` | referencia a `review_runs` | names the review run the answer was given in; null outside the review page; no foreign key because the log row is written while the run's time is still being sent |
| servidor | `due_reviews.run_id` | referencia a `set_runs` | with user_id and set_id names the run the answer belonged to; copied, not keyed, so the log outlives the run's learning data |
| servidor | `due_reviews.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `element_errors.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| servidor | `element_errors.lesson_id` | fuera de la base de datos | id of a lesson inside a content set, referenced by its string id |
| servidor | `element_errors.run_id` | referencia a `set_runs` | with user_id and set_id names a run in set_runs (unique per user, set and run); no foreign key because rows from before set runs existed get their set_runs row only when the run is first read or written |
| servidor | `element_errors.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `lesson_progress.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `review_runs.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `set_runs.run_id` | no es una referencia | the run's own number within its user and set (1, 2, ...) |
| servidor | `set_runs.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `speech_recordings.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| servidor | `speech_recordings.set_id` | fuera de la base de datos | id of a content set from a content repository; the set lives in the content cache on disk, not in the database |
| servidor | `user_missions.template_id` | fuera de la base de datos | id of a mission template in the missions plugin's catalog (templates.yaml) |
| servidor | `xp_purchases.item_id` | fuera de la base de datos | id of an avatar frame, mascot variant or arcade game from the frontend shop catalogs; item_kind says which |
| navegador | `aiValidationResults.set_id` | fuera de la base de datos | id of the checked content set; the report's id is source#set_id |
| navegador | `contentSets.set_id` | fuera de la base de datos | the set's own id from the content repository manifest; with source and version it forms the cache key id |
| navegador | `dueReviews.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| navegador | `dueReviews.lesson_id` | fuera de la base de datos | id of a lesson inside a content set, referenced by its string id |
| navegador | `dueReviews.review_run_id` | referencia a `reviewRuns` | names the review run the answer was given in; null outside the review page |
| navegador | `dueReviews.run_id` | referencia a `setRuns` | with user_id and set_id names the run the answer belonged to; copied, not keyed, so the log outlives the run's learning data |
| navegador | `dueReviews.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `elementErrors.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| navegador | `elementErrors.lesson_id` | fuera de la base de datos | id of a lesson inside a content set, referenced by its string id |
| navegador | `elementErrors.run_id` | referencia a `setRuns` | with user_id and set_id names a run in setRuns; the run of a row from before set runs existed is created only when it is first read or written |
| navegador | `elementErrors.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `lessonProgress.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `reviewRuns.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `setRuns.run_id` | no es una referencia | the run's own number within its user and set (1, 2, ...) |
| navegador | `setRuns.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `speechRecordings.exercise_id` | fuera de la base de datos | id of an exercise inside a lesson of a content set |
| navegador | `speechRecordings.set_id` | fuera de la base de datos | id of a content set from a content repository; contentSets keys a cached set by source, set_id and version, so set_id alone names no single row |
| navegador | `userMissions.template_id` | fuera de la base de datos | id of a mission template in the missions plugin's catalog (templates.yaml) |
| navegador | `xpPurchases.item_id` | fuera de la base de datos | id of an avatar frame, mascot variant or arcade game from the frontend shop catalogs; item_kind says which |
