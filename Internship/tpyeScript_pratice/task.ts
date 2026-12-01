
type TaskStatus = "pending" | "in-progress" | "completed";

type TaskPriorityLvl = "low" | "medium" | "high";

class Task {
  constructor(
    public readonly id: number,
    public title: string,
    public priority: TaskPriorityLvl = "medium",
    private status: TaskStatus = "pending"
  ) {}

  complete(): void {
    this.status = "completed";
  }

  start(): void {
    if (this.status === "pending") {
      this.status = "in-progress";
    }
  }

  getStatus(): TaskStatus {
    return this.status;
  }
}

const task = new Task(
  1,
  "Learn TypeScript",
  "high"
);



task.start();

console.log(task.getStatus());

task.complete();

console.log(task.getStatus()); 
