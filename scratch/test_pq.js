import { PriorityQueue } from '../src/utils/PriorityQueue.js';

const pq = new PriorityQueue((a, b) => a - b);
pq.push(10);
pq.push(5);
pq.push(15);
pq.push(2);

console.log('PQ Size:', pq.size());
console.log('PQ Pop (expected 2):', pq.pop());
console.log('PQ Pop (expected 5):', pq.pop());
console.log('PQ Pop (expected 10):', pq.pop());
console.log('PQ Pop (expected 15):', pq.pop());
console.log('PQ Empty:', pq.isEmpty());
