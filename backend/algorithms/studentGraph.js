
class StudentGraph {
  constructor(students, connections) {
    this.graph = {};
    this.studentMap = {};

    // Create vertices for all students
    students.forEach((student) => {
      const id = student._id.toString();

      this.graph[id] = [];

      this.studentMap[id] = {
        _id: id,
        fullName: student.fullName,
        email: student.email,
      };
    });

    // Create edges for accepted connections
    connections.forEach((connection) => {
      const requester = connection.requester?._id
        ? connection.requester._id.toString()
        : connection.requester?.toString();

      const recipient = connection.recipient?._id
        ? connection.recipient._id.toString()
        : connection.recipient?.toString();

      if (!this.graph[requester] || !this.graph[recipient]) return;

      if (!this.graph[requester].includes(recipient)) {
        this.graph[requester].push(recipient);
        this.graph[recipient].push(requester);
      }
    });
  }

  // BFS - Breadth First Search
  BFS(startNode) {
    if (!this.graph[startNode]) return [];

    const visited = new Set([startNode]);
    const queue = [startNode];
    const result = [];

    let front = 0;

    while (front < queue.length) {
      const current = queue[front++];
      result.push(current);

      this.graph[current].forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      });
    }

    return result;
  }

  // DFS - Depth First Search
  DFS(startNode) {
    if (!this.graph[startNode]) return [];

    const visited = new Set();
    const stack = [startNode];
    const result = [];

    while (stack.length > 0) {
      const current = stack.pop();

      if (visited.has(current)) continue;

      visited.add(current);
      result.push(current);

      [...this.graph[current]].reverse().forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          stack.push(neighbor);
        }
      });
    }

    return result;
  }

  // Find connected components
  getConnectedComponents() {
    const visited = new Set();
    const components = [];

    Object.keys(this.graph).forEach((node) => {
      if (visited.has(node)) return;

      const component = this.BFS(node);

      component.forEach((id) => visited.add(id));
      components.push(component);
    });

    return components;
  }

  // Get student degree and neighbors
  getStudentNetwork() {
    return Object.keys(this.graph).map((id) => ({
      ...this.studentMap[id],
      connections: this.graph[id].length,
      neighbors: this.graph[id],
    }));
  }

  // Get most connected students
  getMostConnectedStudents() {
    const network = this.getStudentNetwork();

    const maxDegree = Math.max(
      0,
      ...network.map((student) => student.connections)
    );

    return network.filter(
      (student) => maxDegree > 0 && student.connections === maxDegree
    );
  }
}

module.exports = StudentGraph;
