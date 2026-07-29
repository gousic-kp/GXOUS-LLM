# GXOUS Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ CONVERSATION : owns
    CONVERSATION ||--o{ MESSAGE : contains
    USER ||--o{ RAG_DOCUMENT : uploads

    USER {
        string id PK
        string email UK
        string username UK
        string hashed_password
        string full_name
        string role
        boolean is_active
        boolean is_suspended
        datetime created_at
    }

    CONVERSATION {
        string id PK
        string user_id FK
        string title
        string model_name
        text system_prompt
        datetime created_at
        datetime updated_at
    }

    MESSAGE {
        string id PK
        string conversation_id FK
        string role
        text content
        int prompt_tokens
        int completion_tokens
        int total_tokens
        float latency_ms
        json attachments
        datetime created_at
    }

    MODEL_CONFIG {
        string id PK
        string name UK
        string provider
        string display_name
        int context_window
        int max_tokens
        float temperature
        boolean is_enabled
    }

    SYSTEM_METRIC {
        string id PK
        float cpu_percent
        float memory_percent
        int active_connections
        float requests_per_second
        datetime timestamp
    }
```
