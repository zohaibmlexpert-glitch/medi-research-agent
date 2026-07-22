from fastapi import APIRouter, HTTPException
from app.schemas.models import GraphResponse, GraphEdge, GraphNode
from app.services.knowledge_graph.graph_service import knowledge_graph_service

router = APIRouter(prefix="/knowledge-graph", tags=["knowledge-graph"])


@router.get("", response_model=GraphResponse)
def get_graph() -> GraphResponse:
    return knowledge_graph_service.get_graph()


@router.get("/nodes/{node_id}", response_model=GraphNode)
def get_node(node_id: str) -> GraphNode:
    node = knowledge_graph_service.find_node(node_id)
    if not node:
        raise HTTPException(status_code=404, detail="Node not found")
    return node


@router.get("/nodes/{node_id}/neighbors", response_model=list[GraphEdge])
def get_neighbors(node_id: str) -> list[GraphEdge]:
    return knowledge_graph_service.get_neighbors(node_id)
