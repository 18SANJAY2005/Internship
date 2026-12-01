"use strict";
const one = [
    {
        id: 1,
        title: "Learn TypeScript",
        description: "Practise array methods",
        priority: "high",
        completed: false,
        status: "pending"
    },
    {
        id: 2,
        title: "Learn Angular",
        description: "Create an Angular project",
        priority: "medium",
        completed: false,
        status: "completed"
    },
    {
        id: 3,
        title: "Complete assignment",
        description: "Submit the task tracker",
        priority: "low",
        completed: true,
        status: "in-progress"
    }
];
const taskTitles = one.map(task => task.title);
console.log(taskTitles);
const pendingTasks = one.filter(task => !task.completed);
console.log(pendingTasks);
const taskFind = one.find(task => task.id === 2);
console.log(taskFind);
const taskFindIndex = one.findIndex(task => task.id === 2);
console.log(taskFindIndex);
