const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

app.post('/bfhl', (req, res) => {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) {
        return res.status(400).json({ error: "Invalid input" });
    }

    const invalid_entries = [];
    const duplicate_edges = [];
    let approvedNodes = []; 
    const trackedPairs = new Set(); 

    // 1. Validation & Duplicates (Includes self-loop fix)
    data.forEach(item => {
        if (typeof item !== 'string') return invalid_entries.push(String(item));
        const trimmed = item.trim();
        
        // Split to check for self-loops (e.g., A->A)
        const parts = trimmed.split('->'); 
        const isSelfLoop = parts.length === 2 && parts[0] === parts[1];

        if (!/^[A-Z]->[A-Z]$/.test(trimmed) || isSelfLoop) {
            invalid_entries.push(item);
        } else {
            if (trackedPairs.has(trimmed)) {
                duplicate_edges.push(item);
            } else {
                trackedPairs.add(trimmed);
                approvedNodes.push(trimmed);
            }
        }
    });

    // 2. Graph Construction Setup
    const nodeConnections = {}; 
    const incomingEdgesCount = {}; 
    const uniqueNodes = new Set();
    const firstParentTracker = {}; // Tracks the first parent to resolve diamond problem

    // Build the directed graph relationships
    approvedNodes.forEach(edge => {
        const [u, v] = edge.split('->');
        uniqueNodes.add(u); 
        uniqueNodes.add(v);
        
        if (!nodeConnections[u]) nodeConnections[u] = [];
        if (!nodeConnections[v]) nodeConnections[v] = [];
        if (!incomingEdgesCount[u]) incomingEdgesCount[u] = 0;
        if (!incomingEdgesCount[v]) incomingEdgesCount[v] = 0;

        // Diamond case handling: only the first encountered parent is accepted
        if (!firstParentTracker[v]) {
            firstParentTracker[v] = u;
            nodeConnections[u].push(v);
            incomingEdgesCount[v]++;
        }
    });

    const hierarchies = [];
    let total_trees = 0;
    let total_cycles = 0;
    let max_depth = -1;
    let largest_tree_root = "";

    const exploredNodes = new Set();
    const currentPathNodes = new Set();

    // Depth First Search (DFS) algorithm to build our trees and detect cyclic dependencies
    function traverseGraph(node, currentTree, currentDepth) {
        exploredNodes.add(node);
        currentPathNodes.add(node);
        let maxSubDepth = currentDepth;
        let hasCycle = false;

        if (nodeConnections[node]) {
            for (let neighbor of nodeConnections[node]) {
                if (!exploredNodes.has(neighbor)) {
                    currentTree[neighbor] = {};
                    const result = traverseGraph(neighbor, currentTree[neighbor], currentDepth + 1);
                    maxSubDepth = Math.max(maxSubDepth, result.depth);
                    if (result.cycle) hasCycle = true;
                } else if (currentPathNodes.has(neighbor)) {
                    hasCycle = true; // Found a back edge, meaning a cycle exists here
                }
            }
        }
        currentPathNodes.delete(node);
        return { depth: maxSubDepth, cycle: hasCycle };
    }

    // 3. Process Valid Trees and extract required structured format
    const sortedNodesList = Array.from(uniqueNodes).sort();

    for (let rootNode of sortedNodesList) {
        // A valid root must have 0 incoming edges (no parents)
        if (!exploredNodes.has(rootNode) && incomingEdgesCount[rootNode] === 0) {
            let treeObj = {};
            treeObj[rootNode] = {};
            const result = traverseGraph(rootNode, treeObj[rootNode], 1);

            let hierarchyItem = { root: rootNode };
            
            if (result.cycle) {
                hierarchyItem.tree = {};
                hierarchyItem.has_cycle = true;
                total_cycles++;
            } else {
                hierarchyItem.tree = treeObj;
                hierarchyItem.depth = result.depth;
                total_trees++;
                
                // Tiebreaker logic to track the largest tree root
                if (result.depth > max_depth) {
                    max_depth = result.depth;
                    largest_tree_root = rootNode;
                } else if (result.depth === max_depth && rootNode < largest_tree_root) {
                    largest_tree_root = rootNode;
                }
            }
            hierarchies.push(hierarchyItem);
        }
    }

    // 4. Handle isolated pure cycles (floating components with no root)
    for (let node of sortedNodesList) {
        if (!exploredNodes.has(node)) {
            let cycleComponent = [];
            const queue = [node];
            exploredNodes.add(node);
            
            // Breadth First Search (BFS) to gather all nodes stuck in this isolated loop
            while(queue.length > 0) {
                let curr = queue.shift();
                cycleComponent.push(curr);
                if(nodeConnections[curr]) {
                    for(let neighbor of nodeConnections[curr]) {
                        if(!exploredNodes.has(neighbor)) {
                            exploredNodes.add(neighbor);
                            queue.push(neighbor);
                        }
                    }
                }
            }
            cycleComponent.sort();
            hierarchies.push({
                root: cycleComponent[0], // Use lexicographically smallest node as the fake root
                tree: {},
                has_cycle: true
            });
            total_cycles++;
        }
    }

    // Final JSON Response
    res.json({
        "user_id": "rudranshyadav_21062004", 
        "email id": "ry9940@srmist.edu.in", 
        "college roll number": "RA2311029010039", 
        "hierarchies": hierarchies,
        "invalid entries": invalid_entries,
        "duplicate edges": duplicate_edges,
        "summary": {
            "total_trees": total_trees, 
            "total_cycles": total_cycles,
            "largest_tree_root": largest_tree_root
        }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));