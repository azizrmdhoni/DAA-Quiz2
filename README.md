## Members of The Group
| Name           | StudentID        | Class     |
| ---            | ---        | ----------|
|Ahsin Khuluqil Karim |5025241063 |     D      |
|Naufal Daffa Alfa Zain |5025241066 |     E      |
|Muhamad Aziz Romdhoni |5025241071 |      E     |

# Maze Solver - BFS Pathfinding

## Project Description

This project is a simple web application created by our group to implement one of the algorithms learned in class DAA, which is **Breadth-First Search (BFS)**. The application is used to generate a maze automatically and find the shortest path from the starting point to the destination point. Through this project, our group wants to show how BFS can be applied to a pathfinding problem. The maze is displayed as a grid, and the user can choose the start and end points directly on the maze. After that, the program runs BFS to find the best possible route. Instead of only showing the final result, this application also visualizes the searching process. This makes it easier to understand how BFS explores each cell before finally finding the path to the destination.

## Algorithms Used

In this project, our group uses two main algorithms: one algorithm to generate the maze and another algorithm to solve the maze.

### 1. Recursive Backtracking for Maze Generation

To generate the maze, our group uses the **Recursive Backtracking** approach. This algorithm works by choosing a cell, then opening a path to one of its unvisited neighboring cells. If there are no more unvisited neighbors, the algorithm goes back to the previous cell and continues checking other possible paths. With this approach, the maze can be generated automatically with a random-looking pattern. After the maze is created, some additional walls are also removed so the maze does not only have one possible path. This makes the BFS searching process more interesting because there can be several possible routes to explore.

### 2. Breadth-First Search for Shortest Path Finding

The main algorithm used to solve the maze is **Breadth-First Search (BFS)**. Our group chose BFS because it is suitable for a grid-based maze where each path has the same cost or no weight. BFS works by exploring the maze level by level from the starting point. This means the program checks the nearest cells first before moving to cells that are farther away. Because of this behavior, BFS can find the shortest path from the start point to the end point.

In general, the BFS process in our project works as follows:

1. The program adds the start point into the queue.
2. The start point is marked as visited.
3. The program takes the first cell from the queue.
4. The program checks all valid neighboring cells.
5. If a neighbor has not been visited and is not a wall, it is added to the queue.
6. Each visited cell stores its parent so the final path can be reconstructed.
7. If the end point is found, the program rebuilds the path from the end point back to the start point.
8. The shortest path is then displayed on the maze.

## Application Features

The features implemented by our group in this application include:

- Automatic maze generation.
- Maze size adjustment using a slider.
- Start and end point selection directly on the canvas.
- BFS execution to find the shortest path.
- Visualization of the BFS searching process.
- Display of the final path found by the algorithm.
- Information display such as visited cells, path length, and processing time.
- Clear option to reset the search result and try different start and end points.

## File Structure

```
├── index.html
├── style.css
└── app.js
