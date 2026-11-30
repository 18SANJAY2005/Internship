"use strict";
class Task {
    constructor(id, title, priority = "medium", status = "pending") {
        this.id = id;
        this.title = title;
        this.priority = priority;
        this.status = status;
    }
    complete() {
        this.status = "completed";
    }
    start() {
        if (this.status === "pending") {
            this.status = "in-progress";
        }
    }
    getStatus() {
        return this.status;
    }
}
const task = new Task(1, "Learn TypeScript", "high");
task.start();
console.log(task.getStatus()); // in-progress
task.complete();
console.log(task.getStatus()); // completed
