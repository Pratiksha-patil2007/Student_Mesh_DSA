
class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  // Swap two elements
  swap(i, j) {
    [this.heap[i], this.heap[j]] = [
      this.heap[j],
      this.heap[i],
    ];
  }

  // Insert a mentor into the Max Heap
  enqueue(mentor) {
    this.heap.push(mentor);

    let index = this.heap.length - 1;

    // Move higher-scoring mentors upwards
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);

      if (
        this.heap[parentIndex].matchScore >=
        this.heap[index].matchScore
      ) {
        break;
      }

      this.swap(parentIndex, index);
      index = parentIndex;
    }
  }

  // Remove and return the highest-scoring mentor
  dequeue() {
    if (this.heap.length === 0) {
      return null;
    }

    if (this.heap.length === 1) {
      return this.heap.pop();
    }

    const highestPriority = this.heap[0];

    this.heap[0] = this.heap.pop();

    let index = 0;

    // Move the highest-scoring child upwards
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;

      let largest = index;

      if (
        left < this.heap.length &&
        this.heap[left].matchScore >
          this.heap[largest].matchScore
      ) {
        largest = left;
      }

      if (
        right < this.heap.length &&
        this.heap[right].matchScore >
          this.heap[largest].matchScore
      ) {
        largest = right;
      }

      if (largest === index) {
        break;
      }

      this.swap(index, largest);
      index = largest;
    }

    return highestPriority;
  }

  // Check whether the queue is empty
  isEmpty() {
    return this.heap.length === 0;
  }
}

module.exports = PriorityQueue;
