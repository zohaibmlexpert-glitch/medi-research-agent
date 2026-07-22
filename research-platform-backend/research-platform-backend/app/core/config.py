from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Meridian Research Intelligence API"
    api_v1_prefix: str = "/api/v1"
    environment: str = "development"

    # When False, all services use real storage / real LLM.
    demo_mode: bool = False

    # SQLite (replaces Postgres — no server required)
    sqlite_dsn: str = "sqlite:///./meridian.db"

    # Legacy Postgres key kept so existing db/postgres.py import doesn't break
    postgres_dsn: str = "sqlite:///./meridian.db"

    # Neo4j (not used — replaced by NetworkX graph stored in graph_store_path)
    neo4j_uri: str = "bolt://localhost:7687"
    neo4j_user: str = "neo4j"
    neo4j_password: str = "password"

    # Redis (not used — replaced by diskcache at cache_dir)
    redis_url: str = "redis://localhost:6379/0"

    # CORS — add your Cloudflare Pages URL here after deployment
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://localhost:4173",
        "http://127.0.0.1:5173",
        "https://meridian-research-74u.pages.dev",
        "https://meridian-research.pages.dev",
        "https://medi-research-agent-production.up.railway.app",
        "https://*.pages.dev",
        "https://*.railway.app",
    ]

    # LLM
    llm_provider: str = "groq"
    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    openai_api_key: str | None = None

    # PubMed
    pubmed_max_results: int = 20

    # Local file paths
    vector_store_path: str = "./data/vector_store"
    graph_store_path: str = "./data/graph.json"
    cache_dir: str = "./data/cache"


settings = Settings()
