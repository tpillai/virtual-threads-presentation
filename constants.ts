import type { Scene } from './types';
import { ProcessingState } from './types';

const scenesRawData = [
  { time: "0:00", visuals: "Title Card: 'Java Virtual Threads Explained'", script: "(Uplifting, modern tech music starts)" },
  { time: "0:05", visuals: "Animated graphic of a single OS thread tied to a block labeled 'Task 1: Waiting for DB.'", script: "For decades, concurrency in Java has relied on the Platform Thread. A platform thread is a direct, expensive wrapper around an operating system thread." },
  { time: "0:13", visuals: "The OS Thread graphic remains blocked, while a queue of 50-100 pending tasks piles up.", script: "This worked, but when your thread hits a common I/O operation—like waiting for a database query or a network call—it blocks. It can't do anything else. This wastes OS resources and limits you to only a few thousand concurrent users." },
  { time: "0:25", visuals: "Transition to the 'Restaurant Analogy' graphics (Waiters and Pagers). A stylish, modern restaurant setting.", script: "Enter Virtual Threads, the revolutionary solution from Project Loom. The best way to think of it is a restaurant analogy." },
  { time: "0:33", visuals: "A heavyweight, slow-moving waiter robot (representing a Platform Thread) stands rigidly next to a waiting customer's table.", script: "In the old world, the Platform Thread is a waiter who must stand at your table for 20 minutes while your steak cooks. The waiter is stuck, serving no one else." },
  { time: "0:45", visuals: "Lightweight, glowing pagers (representing Virtual Threads) are given to customers. A single, efficient waiter robot (Carrier Thread) quickly serves many tables.", script: "With Virtual Threads, the waiter, now called the Carrier Thread, hands you a pager and goes to serve other tables. The instant your I/O is done—your steak is ready—the next available waiter picks up serving exactly where the last one left off." },
  { time: "0:57", visuals: "Simple graphic: 1 Platform Thread icon connecting to 1 OS Thread icon vs. 1 Carrier Thread icon connecting to a massive cloud of 10,000 Virtual Thread icons.", script: "Virtual Threads are so cheap and abundant you can have millions of them running concurrently on a small pool of just a few hundred OS threads. This gives you massive throughput without complex asynchronous code." },
  { time: "1:10", visuals: "Transition to IDE/Code Screen. Segment Title: 'Implementation: The Code Change'", script: "The best part? The way you write concurrent code barely changes." },
  { time: "1:18", visuals: "Side-by-Side Code Comparison in a modern IDE theme. Left side shows `new Thread(task).start()`. Right side shows `Thread.ofVirtual().start()`. The `ofVirtual()` method is highlighted with a glowing effect.", script: "To create a single Virtual Thread, you simply use the new static factory method on the Thread class: Thread.ofVirtual().start(). The task inside the thread is identical." },
  { time: "1:35", visuals: "Focus on simple, synchronous task code inside a thread, like `Thread.sleep(100)` simulating I/O, which is clear and easy to read.", script: "You can now write clear, blocking, synchronous code, and the Java Virtual Machine automatically handles the efficient unmounting and mounting of your Virtual Thread onto a Carrier Thread behind the scenes." },
  { time: "1:48", visuals: "Transition to a more complex ExecutorService code example, showing a full application context.", script: "But in production, you use an ExecutorService. This is where Virtual Threads truly shine." },
  { time: "1:55", visuals: "The code `Executors.newVirtualThreadPerTaskExecutor()` is highlighted in the IDE, showing its usage.", script: "Instead of a traditional, fixed-size thread pool, you use the new factory method: Executors.newVirtualThreadPerTaskExecutor()." },
  { time: "2:08", visuals: "An animation shows a loop submitting 100,000 tasks to this new executor, with virtual threads being created effortlessly.", script: "This executor creates a brand new Virtual Thread for every single task you submit. No more configuring thread pool sizes, no more wasted resources. You can easily submit tens of thousands of tasks and let the JVM manage the underlying OS resource pool." },
  { time: "2:25", visuals: "A simple, clean benchmark graphic comparing two bars. Platform Threads bar is small, labeled 'Max 5K Requests/sec'. Virtual Threads bar is much larger, labeled 'Max 20K+ Requests/sec'.", script: "This simple change in thread creation can lead to a 4x or more increase in your application's throughput, especially for I/O-heavy services like microservices, web servers, and backends." },
  { time: "2:40", visuals: "A clean summary slide with three bullet points and icons. Key Takeaways: 1. Lightweight, 2. Abundant, 3. Simple Code.", script: "In summary, Virtual Threads offer massive scalability by decoupling the Java Thread from the expensive OS Thread. They let you write simple, readable, synchronous code, but execute it with the efficiency of asynchronous programming." },
  { time: "2:55", visuals: "Final call-to-action screen with prominent Java and JVM logos and text 'Start Experimenting Today'.", script: "Start experimenting with Virtual Threads today to unlock the true potential of high-throughput concurrency in your Java applications. (Music fades)" },
];

// Helper to parse "M:SS" string to seconds
const parseTime = (time: string): number => {
  const parts = time.split(':').map(Number);
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0; // Should not happen with valid data
};

const processedScenes: Scene[] = scenesRawData.map((scene, index) => {
  const startTime = parseTime(scene.time);
  let duration = 10; // Default duration for the last scene

  if (index < scenesRawData.length - 1) {
    const nextStartTime = parseTime(scenesRawData[index + 1].time);
    duration = nextStartTime - startTime;
  }

  return {
    ...scene,
    id: index + 1,
    duration: duration > 0 ? duration : 5, // Ensure positive duration
    imageState: ProcessingState.IDLE,
    audioState: ProcessingState.IDLE,
  };
});

export const SCENE_DATA: Scene[] = processedScenes;
