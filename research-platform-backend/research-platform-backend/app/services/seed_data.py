"""
In-memory data store used in demo_mode.

This mirrors the shape and content of frontend/src/data/mock.ts exactly, so
that swapping demo_mode off (pointing services at real Postgres/Neo4j) is a
drop-in replacement with no schema surprises on the frontend side.
"""
from app.schemas.models import (
    Paper, Entity, EntityKind, Citation, ContradictionPair, ClaimSide,
    Hypothesis, ChatMessage, ChatRole, GraphNode, GraphEdge, TrendPoint, TopicShare,
)

citations: list[Citation] = [
    Citation(id=1, title="BTK Inhibition in Relapsed CLL: A Meta-Analysis", authors="Okafor et al.", year=2024, source="J. Clin. Oncol."),
    Citation(id=2, title="Long-Term Outcomes of Zanubrutinib vs Ibrutinib", authors="Meng, Silva", year=2023, source="Blood Advances"),
    Citation(id=3, title="Resistance Mutations Following Prolonged BTKi Exposure", authors="Haddad et al.", year=2025, source="Leukemia"),
]

papers: list[Paper] = [
    Paper(
        id="p-1042",
        title="BTK Inhibitor Resistance Patterns in Relapsed CLL Cohorts",
        authors=["A. Okafor", "M. Reyes", "T. Lindqvist"],
        organization="Karolinska Institute",
        year=2024,
        journal="Journal of Clinical Oncology",
        abstract="A retrospective analysis of 1,240 relapsed CLL patients treated with second-generation BTK inhibitors, characterizing acquired resistance mutations and time-to-progression across treatment lines.",
        entities=[
            Entity(label="CLL", kind=EntityKind.disease),
            Entity(label="Zanubrutinib", kind=EntityKind.drug),
            Entity(label="BTK", kind=EntityKind.gene),
            Entity(label="Karolinska Institute", kind=EntityKind.organization),
        ],
        confidence=88,
    ),
    Paper(
        id="p-1071",
        title="Comparative Efficacy of Ibrutinib and Zanubrutinib in Elderly Patients",
        authors=["Y. Meng", "C. Silva"],
        organization="Dana-Farber Cancer Institute",
        year=2023,
        journal="Blood Advances",
        abstract="A multi-center trial comparing progression-free survival between ibrutinib and zanubrutinib cohorts, stratified by age and cardiovascular risk factors.",
        entities=[
            Entity(label="CLL", kind=EntityKind.disease),
            Entity(label="Ibrutinib", kind=EntityKind.drug),
            Entity(label="Zanubrutinib", kind=EntityKind.drug),
            Entity(label="Dana-Farber Cancer Institute", kind=EntityKind.organization),
        ],
        confidence=91,
    ),
    Paper(
        id="p-1103",
        title="Resistance Mutations Following Prolonged BTKi Exposure",
        authors=["R. Haddad", "S. Okonkwo", "L. Bergström"],
        organization="Institut Curie",
        year=2025,
        journal="Leukemia",
        abstract="Whole-exome sequencing of paired pre/post-treatment biopsies identifies C481S and L528W mutations as dominant resistance drivers in extended BTK inhibitor therapy.",
        entities=[
            Entity(label="CLL", kind=EntityKind.disease),
            Entity(label="BTK", kind=EntityKind.gene),
            Entity(label="Institut Curie", kind=EntityKind.organization),
        ],
        confidence=82,
    ),
    Paper(
        id="p-1155",
        title="Combination PI3K/BTK Blockade: Early Phase I Safety Signals",
        authors=["D. Kowalski", "H. Nakamura"],
        organization="MD Anderson Cancer Center",
        year=2025,
        journal="Nature Medicine",
        abstract="First-in-human dose-escalation study of a dual PI3K/BTK inhibitor in relapsed/refractory B-cell malignancies, reporting manageable toxicity and early response signals.",
        entities=[
            Entity(label="PI3K", kind=EntityKind.gene),
            Entity(label="BTK", kind=EntityKind.gene),
            Entity(label="MD Anderson Cancer Center", kind=EntityKind.organization),
        ],
        confidence=76,
    ),
]

contradictions: list[ContradictionPair] = [
    ContradictionPair(
        id="c-1",
        topic="Zanubrutinib cardiovascular safety vs. Ibrutinib",
        claimA=ClaimSide(text="Zanubrutinib shows significantly lower rates of atrial fibrillation compared to ibrutinib in elderly cohorts.", source="Meng, Silva 2023", year=2023),
        claimB=ClaimSide(text="No statistically significant difference in cardiovascular events was observed between zanubrutinib and ibrutinib arms.", source="Petrov et al. 2024", year=2024),
        severity="high",
    ),
    ContradictionPair(
        id="c-2",
        topic="Time-to-resistance in second-line BTKi therapy",
        claimA=ClaimSide(text="Median time-to-resistance extends beyond 48 months with second-generation BTK inhibitors.", source="Okafor et al. 2024", year=2024),
        claimB=ClaimSide(text="Resistance mutations were detected in over 30% of patients within 24 months of treatment initiation.", source="Haddad et al. 2025", year=2025),
        severity="medium",
    ),
    ContradictionPair(
        id="c-3",
        topic="PI3K/BTK combination toxicity profile",
        claimA=ClaimSide(text="Combination blockade is well tolerated with grade 1-2 adverse events predominating.", source="Kowalski, Nakamura 2025", year=2025),
        claimB=ClaimSide(text="Dose-limiting hepatotoxicity was observed in 18% of patients receiving combination therapy.", source="Fischer et al. 2025", year=2025),
        severity="high",
    ),
]

hypotheses: list[Hypothesis] = [
    Hypothesis(
        id="h-1",
        question="Does sequential PI3K→BTK inhibition delay resistance onset compared to concurrent dosing?",
        rationale="Resistance mutation profiles (C481S, L528W) cluster differently across dosing schedules in the reviewed cohorts, suggesting a sequencing effect worth isolating.",
        relatedDrug="PI3K/BTK dual inhibitor",
        relatedDisease="CLL",
        noveltyScore=84,
    ),
    Hypothesis(
        id="h-2",
        question="Can baseline TP53 status predict cardiovascular risk under zanubrutinib?",
        rationale="Cardiovascular event variance across studies is unexplained by age alone; genomic co-factors are underexplored in current literature.",
        relatedDrug="Zanubrutinib",
        relatedDisease="CLL",
        noveltyScore=77,
    ),
    Hypothesis(
        id="h-3",
        question="Is there an optimal biopsy interval for early resistance-mutation detection?",
        rationale="Current studies sample at inconsistent intervals (12, 24, 48 months), making resistance kinetics difficult to compare across cohorts.",
        relatedDisease="CLL",
        noveltyScore=69,
    ),
]

chat_seed: list[ChatMessage] = [
    ChatMessage(id="m-1", role=ChatRole.user, content="Which studies contradict each other on zanubrutinib cardiovascular safety?"),
    ChatMessage(
        id="m-2",
        role=ChatRole.assistant,
        content=(
            "Two cohort studies disagree on this. Meng & Silva (2023) report significantly lower atrial "
            "fibrillation rates for zanubrutinib versus ibrutinib in elderly patients, while Petrov et al. "
            "(2024) found no statistically significant difference between the two drugs. The discrepancy "
            "may stem from differing age-stratification methods."
        ),
        citations=[citations[1]],
        confidence=74,
    ),
]

graph_nodes: list[GraphNode] = [
    GraphNode(id="n1", label="CLL", kind=EntityKind.disease, x=340, y=160),
    GraphNode(id="n2", label="BTK", kind=EntityKind.gene, x=180, y=260),
    GraphNode(id="n3", label="Zanubrutinib", kind=EntityKind.drug, x=500, y=260),
    GraphNode(id="n4", label="Ibrutinib", kind=EntityKind.drug, x=500, y=100),
    GraphNode(id="n5", label="PI3K", kind=EntityKind.gene, x=180, y=100),
    GraphNode(id="n6", label="Karolinska Institute", kind=EntityKind.organization, x=340, y=340),
    GraphNode(id="n7", label="Dana-Farber Cancer Institute", kind=EntityKind.organization, x=620, y=180),
]

graph_edges: list[GraphEdge] = [
    GraphEdge(source="n1", target="n2", relation="implicated gene"),
    GraphEdge(source="n2", target="n3", relation="target of"),
    GraphEdge(source="n2", target="n4", relation="target of"),
    GraphEdge(source="n2", target="n5", relation="co-pathway"),
    GraphEdge(source="n1", target="n6", relation="studied by"),
    GraphEdge(source="n3", target="n7", relation="studied by"),
    GraphEdge(source="n1", target="n3", relation="treated with"),
    GraphEdge(source="n1", target="n4", relation="treated with"),
]

trend_data: list[TrendPoint] = [
    TrendPoint(month="Feb", papers=210, trials=12),
    TrendPoint(month="Mar", papers=248, trials=15),
    TrendPoint(month="Apr", papers=231, trials=14),
    TrendPoint(month="May", papers=289, trials=19),
    TrendPoint(month="Jun", papers=312, trials=21),
    TrendPoint(month="Jul", papers=356, trials=24),
]

topic_share: list[TopicShare] = [
    TopicShare(topic="Oncology", value=34),
    TopicShare(topic="Immunology", value=22),
    TopicShare(topic="Neurology", value=18),
    TopicShare(topic="Cardiology", value=14),
    TopicShare(topic="Infectious Disease", value=12),
]
