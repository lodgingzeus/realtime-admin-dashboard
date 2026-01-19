import React from "react";

import { type HttpError, useGo, useList, useUpdate } from "@refinedev/core";
import type { GetFieldsFromList } from "@refinedev/nestjs-query";

import type { DragEndEvent } from "@dnd-kit/core";

import type { TaskUpdateInput } from "@/graphql/schema.types";
import type { TasksQuery, TaskStagesQuery } from "@/graphql/types";
import { TASK_STAGES_QUERY, TASKS_QUERY } from "@/graphql/queries";
import { UPDATE_TASK_STAGE_MUTATION } from "@/graphql/mutations";

import { KanbanAddCardButton } from "../components/add-card-button";
import { KanbanBoard, KanbanBoardContainer } from "../kanban/board";
import { ProjectCardMemo, ProjectCardSkeleton } from "../kanban/card";
import { KanbanColumn, KanbanColumnSkeleton } from "../kanban/column";
import { KanbanItem } from "../kanban/item";

type Task = GetFieldsFromList<TasksQuery>;
type TaskStage = GetFieldsFromList<TaskStagesQuery> & { tasks: Task[] };

export const TasksListPage = ({ children }: React.PropsWithChildren) => {
    const go = useGo();

    const {
        result: stagesResult,
        query: { isLoading: isLoadingStages },
    } = useList<TaskStage>({
        resource: "taskStages",
        liveMode: "off",
        filters: [
            {
                field: "title",
                operator: "in",
                value: ["TODO", "IN PROGRESS", "IN REVIEW", "DONE"],
            },
        ],
        sorters: [
            {
                field: "createdAt",
                order: "asc",
            },
        ],
        meta: {
            gqlQuery: TASK_STAGES_QUERY,
        },
    });

    const {
        result: tasksResult,
        query: { isLoading: isLoadingTasks },
    } = useList<GetFieldsFromList<TasksQuery>>({
        resource: "tasks",
        sorters: [
            {
                field: "dueDate",
                order: "asc",
            },
        ],
        queryOptions: {
            enabled: !!stagesResult?.data,
        },
        pagination: {
            mode: "off",
        },
        meta: {
            gqlQuery: TASKS_QUERY,
        },
    });

    // group tasks by stage
    const taskStages = React.useMemo(() => {
        if (!tasksResult?.data || !stagesResult?.data)
            return {
                unassignedStage: [] as Task[],
                columns: [] as TaskStage[],
            };

        const unassignedStage = tasksResult.data.filter((task: Task) => task.stageId === null);

        const grouped: TaskStage[] = stagesResult.data.map((stage: TaskStage) => ({
            ...stage,
            tasks: tasksResult.data.filter((task: Task) => task.stageId?.toString() === stage.id),
        }));

        return {
            unassignedStage,
            columns: grouped,
        };
    }, [tasksResult, stagesResult]);

    const { mutate: updateTask } = useUpdate<Task, HttpError, TaskUpdateInput>({
        resource: "tasks",
        mutationMode: "optimistic",
        successNotification: false,
        meta: {
            gqlMutation: UPDATE_TASK_STAGE_MUTATION,
        },
    });

    const handleOnDragEnd = (event: DragEndEvent) => {
        let stageId = event.over?.id as undefined | string | null;
        const taskId = event.active.id as string;
        const taskStageId = event.active.data.current?.stageId;

        if (taskStageId === stageId) {
            return;
        }

        if (stageId === "unassigned") {
            stageId = null;
        }

        updateTask({
            id: taskId,
            values: {
                stageId: stageId,
            },
        });
    };

    const handleAddCard = (args: { stageId: string }) => {
        const path =
            args.stageId === "unassigned"
                ? "/tasks/new"
                : `/tasks/new?stageId=${args.stageId}`;

        go({ to: path, type: "replace" });
    };

    const isLoading = isLoadingTasks || isLoadingStages;

    if (isLoading) return <PageSkeleton />;

    return (
        <>
            <KanbanBoardContainer>
                <KanbanBoard onDragEnd={handleOnDragEnd}>
                    <KanbanColumn
                        id={"unassigned"}
                        title={"unassigned"}
                        count={taskStages?.unassignedStage?.length || 0}
                        onAddClick={() => handleAddCard({ stageId: "unassigned" })}
                    >
                        {taskStages.unassignedStage?.map((task) => {
                            return (
                                <KanbanItem
                                    key={task.id}
                                    id={task.id}
                                    data={{ ...task, stageId: "unassigned" }}
                                >
                                    <ProjectCardMemo
                                        {...task}
                                        dueDate={task.dueDate || undefined}
                                    />
                                </KanbanItem>
                            );
                        })}
                        {!taskStages.unassignedStage?.length && (
                            <KanbanAddCardButton
                                onClick={() => handleAddCard({ stageId: "unassigned" })}
                            />
                        )}
                    </KanbanColumn>
                    {taskStages.columns?.map((column) => {
                        return (
                            <KanbanColumn
                                key={column.id}
                                id={column.id}
                                title={column.title}
                                count={column.tasks.length}
                                onAddClick={() => handleAddCard({ stageId: column.id })}
                            >
                                {isLoading && <ProjectCardSkeleton />}
                                {!isLoading &&
                                    column.tasks.map((task) => {
                                        return (
                                            <KanbanItem key={task.id} id={task.id} data={task}>
                                                <ProjectCardMemo
                                                    {...task}
                                                    dueDate={task.dueDate || undefined}
                                                />
                                            </KanbanItem>
                                        );
                                    })}
                                {!column.tasks.length && (
                                    <KanbanAddCardButton
                                        onClick={() =>
                                            handleAddCard({
                                                stageId: column.id,
                                            })
                                        }
                                    />
                                )}
                            </KanbanColumn>
                        );
                    })}
                </KanbanBoard>
            </KanbanBoardContainer>
            {children}
        </>
    );
};

const PageSkeleton = () => {
    const columnCount = 6;
    const itemCount = 4;

    return (
        <KanbanBoardContainer>
            {Array.from({ length: columnCount }).map((_, index) => {
                return (
                    <KanbanColumnSkeleton key={index}>
                        {Array.from({ length: itemCount }).map((_, index) => {
                            return <ProjectCardSkeleton key={index} />;
                        })}
                    </KanbanColumnSkeleton>
                );
            })}
        </KanbanBoardContainer>
    );
};
