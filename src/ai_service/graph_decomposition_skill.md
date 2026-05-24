# Knowledge Graph Decomposition Skill & Rules (知识图谱拆解规则与经验指南)

This document defines the "Skill" and principles for decomposing complex multi-domain topics into a high-fidelity, sequential, and logical flowchart structure (Knowledge Graph). It is designed to guide both developers and the AI generator to output intuitive and structured layouts.

---

## 1. Core Problem: The Layout Dilemma

When visualizing a complex process (e.g., semiconductor manufacturing, game digital twin engineering) in a 2D canvas, a standard hierarchical top-down tree has a major flaw:
* **The Root Fallacy**: Placing the final product (e.g., "Finished Chip" or "GTA5 Game") as the top root node, with children pointing to manufacturing stages, forces the stages and their inner details to expand horizontally.
* **Chaotic Layouts**: Parallel branches are placed at the same visual depth (vertical level), putting early inputs (e.g., "Silicon Wafer") and final outputs (e.g., "BGA Packaging") side-by-side. This forces the viewer's eyes to make disjointed bottom-to-top jumps to reconstruct the sequence.

---

## 2. The Solution: Progressive Flowcharts

To ensure high-fidelity, premium visual layout, the graph **must** be modeled as a progressive timeline pipeline that flows strictly from top (earliest, most fundamental inputs/steps) to bottom (final packaged product/concept).

### 2.1 Rule 1: Prerequisite/Raw Material First (The Root)
* The entry node (`n1`, with **0 incoming edges**) must represent the absolute earliest raw input, prerequisite, or base-level step (e.g., "Silicon Wafer Import" or "Field Photo Sampling").
* **Never** place the final unified product or broad concept as the root node.

### 2.2 Rule 2: Chronological Stage Sequencing
* Group the detailed steps into 3 distinct chronological phases (Stages).
* Each Stage is represented by a `process` node (e.g., "Stage 1: Physical Map Construction", "Stage 2: City Ecological Simulation").
* These stages must act as checkpoint milestones in the sequential pipeline.

### 2.3 Rule 3: Single-Chain Pipeline Wiring (Edge Design)
To force the layout engine's BFS algorithm to align nodes linearly into a beautiful vertical flowchart:
1. **Intra-stage flow**: The steps inside a stage must be chained sequentially using `flow` edges:
   `Step 1.1` --[flow]--> `Step 1.2` --[flow]--> `Step 1.3`.
2. **Stage transition**: The last step of a stage must flow directly into the next Stage process node using a `flow` edge:
   `Step 1.3` --[flow]--> `Stage 2`.
3. **Stage entry**: The Stage process node then flows into its first detail step:
   `Stage 2` --[flow]--> `Step 2.1`.
4. **Final Climax (The Sink)**: The last stage's final step flows into the final product node (`concept` node, e.g., "GTA5 Digital Twin" or "20nm Finished Chip"), which has **0 outgoing edges** and sits at the very bottom of the graph.

```mermaid
graph TD
    n1[Raw Input / Step 1.1] --"flow"--> n2[Step 1.2]
    n2 --"flow"--> n3[Step 1.3]
    n3 --"flow"--> n4[Stage 1 Process Node]
    n4 --"flow"--> n5[Step 2.1]
    n5 --"flow"--> n6[Step 2.2]
    n6 --"flow"--> n7[Stage 2 Process Node]
    n7 --"flow"--> n8[Final Finished Product]
```

---

## 3. Node and Edge Definitions

### 3.1 Node Types
* **`detail` (细节节点)**: Specific procedural steps, chemical/physical techniques, or architectural tasks (e.g., "Photolithography", "Road Grid Generation"). Always use action-oriented labels (≤ 12 chars).
* **`process` (流程/阶段节点)**: Milestone checkpoints summarizing the cumulative work of the preceding steps. Always prefixed with "阶段X: ..." (≤ 12 chars).
* **`concept` (核心概念/成品节点)**: The final synthesized outcome of the entire process (e.g., "20nm Finished Chip", "GTA5 Digital Twin"). Placed at the very end of the pipeline.

### 3.2 Edge Types
* **`flow` (流程关系)**: Represents temporal and logical sequence ("A leads to/is followed by B"). This is the primary edge type to enforce sequential depths.
* **`compose` (组成关系)**: Used *only* for sub-graph expansions where a detail node is double-clicked to reveal underlying sub-nodes.

---

## 4. Prompt Engineering for AI Generator

When prompting the LLM (`GRAPH_DECOMPOSITION`), inject these strict layout-compatibility constraints directly into the system instructions:

```markdown
You are a Knowledge Structuring Expert. Your task is to decompose the given topic into a highly structured, chronological pipeline graph.

CRITICAL GRAPH CONSTRUCTION PRINCIPLES (MUST OBEY):
1. CHRONOLOGICAL ROOT: The root node (0 incoming edges) MUST be the absolute first raw input or basic prerequisite step of the process. Do NOT put the final product as the root.
2. PROGRESSIVE VERTICAL FLOW: All nodes must follow a strict, single-column chronological sequence using 'flow' edges. A later step must never point to an earlier step.
3. STAGE MILESTONES: Divide the process into 3 chronological stages. The last step of Stage N must flow into the Stage N+1 milestone process node, which then flows into the first step of Stage N+1.
4. TERMINAL CLIMAX: The final node (0 outgoing edges) MUST be the finished concept or ultimate product (e.g. Finished Chip, Unified Open World).
5. Format the output as strict JSON with nodes (id, label <= 12 chars, description, type, canExpand) and edges (id, source, target, type: "flow", label).
```
