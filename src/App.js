import React, { useState, useEffect } from 'react';
import './App.css';

// --- Config ---
const GRID_SIZE = 20;
const START_NODE = [5, 5];
const END_NODE = [15, 15];
const ANIMATION_SPEED_MS = 30;

// --- Node Component ---
const Node = ({ isStart, isEnd, isWall, isVisited, isPath, onMouseDown, onMouseUp, onMouseEnter }) => {
  const classNames = `node ${isStart ? 'node-start' : ''} ${isEnd ? 'node-end' : ''} ${isWall ? 'node-wall' : ''} ${isVisited ? 'node-visited' : ''} ${isPath ? 'node-path' : ''}`;
  
  return (
    <div 
      className={classNames}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseEnter={onMouseEnter}
    ></div>
  );
};

// --- App Component ---
function App() {
  const [grid, setGrid] = useState([]);
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);

  // --- Grid Setup ---
  useEffect(() => {
    resetGrid();
  }, []);

  const createNode = (row, col) => ({
    row,
    col,
    isStart: row === START_NODE[0] && col === START_NODE[1],
    isEnd: row === END_NODE[0] && col === END_NODE[1],
    isWall: false,
    isVisited: false,
    isPath: false,
    distance: Infinity,
    previousNode: null,
  });

  const createGrid = () => {
    const newGrid = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      const currentRow = [];
      for (let col = 0; col < GRID_SIZE; col++) {
        currentRow.push(createNode(row, col));
      }
      newGrid.push(currentRow);
    }
    return newGrid;
  };

  const resetGrid = () => {
    setGrid(createGrid());
    // Clear all animation classes
    document.querySelectorAll('.node').forEach(node => {
        node.classList.remove('node-visited', 'node-path');
    });
    setIsVisualizing(false);
  };

  // --- Wall Toggling ---
  const toggleWall = (row, col) => {
    if (isVisualizing) return;
    const newGrid = grid.slice();
    const node = newGrid[row][col];
    if (node.isStart || node.isEnd) return;
    
    const newNode = { ...node, isWall: !node.isWall };
    newGrid[row][col] = newNode;
    setGrid(newGrid);
  };

  const handleMouseDown = (row, col) => {
    if (isVisualizing) return;
    toggleWall(row, col);
    setIsMousePressed(true);
  };

  const handleMouseUp = () => {
    setIsMousePressed(false);
  };

  const handleMouseEnter = (row, col) => {
    if (!isMousePressed || isVisualizing) return;
    toggleWall(row, col);
  };

  // --- BFS Algorithm ---
  const visualizeBFS = () => {
    if (isVisualizing) return;
    setIsVisualizing(true);
    
    const startNode = grid[START_NODE[0]][START_NODE[1]];
    const endNode = grid[END_NODE[0]][END_NODE[1]];
    
    const visitedNodesInOrder = bfs(grid, startNode, endNode);
    const shortestPath = getShortestPath(endNode);

    animateVisualization(visitedNodesInOrder, shortestPath);
  };

  const animateVisualization = (visitedNodes, path) => {
    for (let i = 0; i <= visitedNodes.length; i++) {
      if (i === visitedNodes.length) {
        setTimeout(() => {
          animateShortestPath(path);
        }, i * ANIMATION_SPEED_MS);
        return;
      }
      
      const node = visitedNodes[i];
      if (node.isStart || node.isEnd) continue;
      
      setTimeout(() => {
        document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-visited');
      }, i * ANIMATION_SPEED_MS);
    }
  };

  const animateShortestPath = (path) => {
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      if (node.isStart || node.isEnd) continue;
      
      setTimeout(() => {
        document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-path');
      }, i * (ANIMATION_SPEED_MS * 2));
    }
    setIsVisualizing(false); // Allow reset
  };

  return (
    <div className="app">
      <div className="header">
        <h1>Pathfinding Visualizer</h1>
        <button onClick={visualizeBFS} disabled={isVisualizing}>
          Visualize BFS
        </button>
        <button onClick={resetGrid} disabled={isVisualizing}>
          Reset Grid
        </button>
      </div>
      <div className="grid">
        {grid.map((row, rowIdx) => (
          <div key={rowIdx} className="grid-row">
            {row.map((node, nodeIdx) => (
              <Node
                key={nodeIdx}
                id={`node-${node.row}-${node.col}`}
                {...node}
                onMouseDown={() => handleMouseDown(node.row, node.col)}
                onMouseUp={handleMouseUp}
                onMouseEnter={() => handleMouseEnter(node.row, node.col)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Algorithm Implementation (BFS) ---
function bfs(grid, startNode, endNode) {
  const queue = [startNode];
  const visitedNodesInOrder = [];
  startNode.isVisited = true;
  startNode.distance = 0;

  while (queue.length) {
    const currentNode = queue.shift();
    visitedNodesInOrder.push(currentNode);

    if (currentNode === endNode) return visitedNodesInOrder;

    const neighbors = getNeighbors(currentNode, grid);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited && !neighbor.isWall) {
        neighbor.isVisited = true;
        neighbor.distance = currentNode.distance + 1;
        neighbor.previousNode = currentNode;
        queue.push(neighbor);
      }
    }
  }
  return visitedNodesInOrder; // No path found
}

function getNeighbors(node, grid) {
  const neighbors = [];
  const { row, col } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < GRID_SIZE - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < GRID_SIZE - 1) neighbors.push(grid[row][col + 1]);
  return neighbors;
}

function getShortestPath(endNode) {
  const path = [];
  let currentNode = endNode;
  while (currentNode !== null) {
    path.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return path;
}

export default App;