"""
Knowledge graph service — backed by NetworkX, persisted to JSON.
Builds the graph dynamically from papers in the SQLite store.
Falls back to seed data on first run.
"""
import json
import logging
import math
import os
import threading
from pathlib import Path

import networkx as nx

from app.core.config import settings
from app.schemas.models import GraphResponse, GraphNode, GraphEdge, EntityKind
from app.services import seed_data

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_graph: nx.Graph = nx.Graph()
_graph_path = Path(settings.graph_store_path)


def _save_graph() -> None:
    _graph_path.parent.mkdir(parents=True, exist_ok=True)
    data = nx.node_link_data(_graph)
    _graph_path.write_text(json.dumps(data, indent=2))


def _load_graph() -> None:
    global _graph
    if _graph_path.exists():
        try:
            data = json.loads(_graph_path.read_text())
            _graph = nx.node_link_graph(data)
            logger.info("Loaded graph: %d nodes, %d edges", _graph.number_of_nodes(), _graph.number_of_edges())
            return
        except Exception as exc:
            logger.warning("Could not load graph file, rebuilding: %s", exc)
    # Seed with default graph data
    _seed_graph()


def _seed_graph() -> None:
    """Populate graph from seed data so it works immediately on first run."""
    global _graph
    _graph = nx.Graph()
    for node in seed_data.graph_nodes:
        _graph.add_node(node.id, label=node.label, kind=node.kind, x=node.x, y=node.y)
    for edge in seed_data.graph_edges:
        _graph.add_edge(edge.source, edge.target, relation=edge.relation)
    _save_graph()


def _layout_positions(G: nx.Graph) -> dict[str, tuple[float, float]]:
    """Compute spring layout positions scaled to canvas (700x400)."""
    if G.number_of_nodes() == 0:
        return {}
    pos = nx.spring_layout(G, seed=42, k=2.0 / math.sqrt(max(G.number_of_nodes(), 1)))
    # Scale from [-1,1] to [80,620] x [60,340]
    result = {}
    for node_id, (px, py) in pos.items():
        result[node_id] = (
            round((px + 1) / 2 * 540 + 80, 1),
            round((py + 1) / 2 * 280 + 60, 1),
        )
    return result


def rebuild_from_papers(papers) -> None:
    """Rebuild graph from a list of Paper objects."""
    global _graph
    with _lock:
        G = nx.Graph()
        for paper in papers:
            for entity in paper.entities:
                if not G.has_node(entity.label):
                    G.add_node(entity.label, label=entity.label, kind=entity.kind, x=0.0, y=0.0)
        # Connect entities that co-occur in the same paper
        for paper in papers:
            labels = [e.label for e in paper.entities]
            for i in range(len(labels)):
                for j in range(i + 1, len(labels)):
                    if G.has_edge(labels[i], labels[j]):
                        G[labels[i]][labels[j]]["weight"] = G[labels[i]][labels[j]].get("weight", 1) + 1
                    else:
                        G.add_edge(labels[i], labels[j], relation="co-occurs", weight=1)
        # Compute layout
        positions = _layout_positions(G)
        for node_id, (x, y) in positions.items():
            G.nodes[node_id]["x"] = x
            G.nodes[node_id]["y"] = y
        _graph = G
        _save_graph()
        logger.info("Graph rebuilt: %d nodes, %d edges", G.number_of_nodes(), G.number_of_edges())


class KnowledgeGraphService:
    def __init__(self):
        _load_graph()

    def get_graph(self) -> GraphResponse:
        with _lock:
            nodes = [
                GraphNode(
                    id=str(n),
                    label=str(_graph.nodes[n].get("label", n)),
                    kind=EntityKind(_graph.nodes[n].get("kind", "disease"))
                        if _graph.nodes[n].get("kind") in EntityKind.__members__
                        else EntityKind.disease,
                    x=float(_graph.nodes[n].get("x", 0)),
                    y=float(_graph.nodes[n].get("y", 0)),
                )
                for n in _graph.nodes
            ]
            edges = [
                GraphEdge(
                    source=str(u),
                    target=str(v),
                    relation=str(_graph[u][v].get("relation", "related")),
                )
                for u, v in _graph.edges
            ]
        return GraphResponse(nodes=nodes, edges=edges)

    def get_neighbors(self, node_id: str) -> list[GraphEdge]:
        graph = self.get_graph()
        return [e for e in graph.edges if e.source == node_id or e.target == node_id]

    def find_node(self, node_id: str) -> GraphNode | None:
        graph = self.get_graph()
        return next((n for n in graph.nodes if n.id == node_id), None)


knowledge_graph_service = KnowledgeGraphService()
