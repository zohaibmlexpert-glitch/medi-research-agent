"""
Neo4j driver wrapper for production use (demo_mode=False).

KnowledgeGraphService swaps to this once real infra is provisioned. Kept
separate from the service layer so the driver lifecycle (connect/close) is
managed once, at app startup/shutdown, rather than per-request.
"""
from neo4j import GraphDatabase, Driver
from app.core.config import settings

_driver: Driver | None = None


def get_driver() -> Driver:
    global _driver
    if _driver is None:
        _driver = GraphDatabase.driver(
            settings.neo4j_uri,
            auth=(settings.neo4j_user, settings.neo4j_password),
        )
    return _driver


def close_driver() -> None:
    global _driver
    if _driver is not None:
        _driver.close()
        _driver = None


def run_query(cypher: str, **params):
    with get_driver().session() as session:
        result = session.run(cypher, **params)
        return [record.data() for record in result]


# Example production query the graph_service would call:
# run_query(
#     "MATCH (n {id: $id})-[r]-(m) RETURN n, r, m",
#     id=node_id,
# )
