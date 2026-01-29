
'use client';

import { useState, useEffect } from "react";
import { Target, Plus, Trash2, Calendar as CalendarIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Task {
    id: number;
    text: string;
    done: boolean;
    dueDate: Date | null;
}

type TaskType = 'daily' | 'weekly' | 'monthly';

export default function TargetTrackerPage() {
    const [dailyTasks, setDailyTasks] = useState<Task[]>([]);
    const [weeklyTasks, setWeeklyTasks] = useState<Task[]>([]);
    const [monthlyTasks, setMonthlyTasks] = useState<Task[]>([]);
    const [newTaskText, setNewTaskText] = useState("");
    const [newTaskDueDate, setNewTaskDueDate] = useState<Date | undefined>(undefined);
    const [activeTab, setActiveTab] = useState<TaskType>('daily');

    const getTasks = (type: TaskType): Task[] => {
        if (type === 'weekly') return weeklyTasks;
        if (type === 'monthly') return monthlyTasks;
        return dailyTasks;
    };

    const getSetTasks = (type: TaskType): React.Dispatch<React.SetStateAction<Task[]>> => {
        if (type === 'weekly') return setWeeklyTasks;
        if (type === 'monthly') return setMonthlyTasks;
        return setDailyTasks;
    };


    // Load tasks from local storage on component mount
    useEffect(() => {
        const loadTasks = (type: TaskType) => {
             try {
                const savedTasks = localStorage.getItem(`${type}Tasks`);
                if (savedTasks) {
                    const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
                        ...task,
                        dueDate: task.dueDate ? new Date(task.dueDate) : null,
                    }));
                    getSetTasks(type)(parsedTasks);
                }
            } catch (error) {
                console.error(`Failed to parse ${type} tasks from localStorage`, error);
            }
        };
        loadTasks('daily');
        loadTasks('weekly');
        loadTasks('monthly');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Save tasks to local storage whenever they change
    useEffect(() => {
        try {
            localStorage.setItem("dailyTasks", JSON.stringify(dailyTasks));
            localStorage.setItem("weeklyTasks", JSON.stringify(weeklyTasks));
            localStorage.setItem("monthlyTasks", JSON.stringify(monthlyTasks));
        } catch (error) {
            console.error("Failed to save tasks to localStorage", error);
        }
    }, [dailyTasks, weeklyTasks, monthlyTasks]);


    const handleAddTask = () => {
        if (newTaskText.trim() === "") return;
        
        const setTasks = getSetTasks(activeTab);
        const currentTasks = getTasks(activeTab);

        const newTask: Task = {
            id: Date.now(),
            text: newTaskText.trim(),
            done: false,
            dueDate: newTaskDueDate || null,
        };
        setTasks([...currentTasks, newTask]);
        setNewTaskText("");
        setNewTaskDueDate(undefined);
    };

    const toggleTask = (id: number, type: TaskType) => {
        const setTasks = getSetTasks(type);
        setTasks(prevTasks =>
            prevTasks.map(task =>
                task.id === id ? { ...task, done: !task.done } : task
            )
        );
    };

    const deleteTask = (id: number, type: TaskType) => {
        const setTasks = getSetTasks(type);
        setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
    };

    const TaskListComponent = ({ type }: { type: TaskType }) => {
        const tasks = getTasks(type);
        const completedTasks = tasks.filter(task => task.done).length;
        const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

        return (
            <Card>
                <CardHeader>
                    <CardTitle>Your {type.charAt(0).toUpperCase() + type.slice(1)} To-Do List</CardTitle>
                     <CardDescription>Your progress on your {type} study plan.</CardDescription>
                    <div className="flex items-center gap-4 pt-2">
                        <Progress value={progress} className="w-[60%]" />
                        <span className="text-sm font-medium text-muted-foreground">{Math.round(progress)}% Complete</span>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {tasks.length > 0 ? (
                            tasks.map((task) => (
                                <div key={task.id} className="flex items-center space-x-3 p-3 rounded-md bg-muted/50 transition-all hover:bg-muted/70">
                                    <Checkbox id={`task-${task.id}`} checked={task.done} onCheckedChange={() => toggleTask(task.id, type)} />
                                    <div className="flex-1">
                                        <Label htmlFor={`task-${task.id}`} className={` ${task.done ? 'line-through text-muted-foreground' : ''}`}>
                                            {task.text}
                                        </Label>
                                        {task.dueDate && (
                                            <p className={cn("text-xs", task.done ? "text-muted-foreground/70" : "text-muted-foreground")}>
                                                Due: {format(task.dueDate, "PPP")}
                                            </p>
                                        )}
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id, type)}>
                                        <Trash2 className="h-4 w-4 text-destructive/70 hover:text-destructive" />
                                        <span className="sr-only">Delete task</span>
                                    </Button>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-muted-foreground py-8">
                                You have no {type} tasks yet. Add one above to get started!
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
                <div className="bg-pink-100 dark:bg-pink-900/50 p-2 rounded-md">
                    <Target className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Target Tracker</h1>
                    <p className="text-muted-foreground">Create and manage your personal study tasks.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Add a New Task</CardTitle>
                    <CardDescription>What do you want to accomplish? The task will be added to the currently selected tab.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <Input
                            placeholder="e.g., Revise Algebra Formulas"
                            value={newTaskText}
                            onChange={e => setNewTaskText(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleAddTask()}
                        />
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full sm:w-[280px] justify-start text-left font-normal",
                                    !newTaskDueDate && "text-muted-foreground"
                                )}
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {newTaskDueDate ? format(newTaskDueDate, "PPP") : <span>Pick a due date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                mode="single"
                                selected={newTaskDueDate}
                                onSelect={setNewTaskDueDate}
                                initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                        <Button onClick={handleAddTask} className="w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" /> Add Task
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="daily" onValueChange={(value) => setActiveTab(value as TaskType)}>
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="daily">Daily</TabsTrigger>
                    <TabsTrigger value="weekly">Weekly</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>
                <TabsContent value="daily" className="mt-4">
                    <TaskListComponent type="daily" />
                </TabsContent>
                <TabsContent value="weekly" className="mt-4">
                    <TaskListComponent type="weekly" />
                </TabsContent>
                <TabsContent value="monthly" className="mt-4">
                     <TaskListComponent type="monthly" />
                </TabsContent>
            </Tabs>

        </div>
    );
}
