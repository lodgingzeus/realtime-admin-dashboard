import { Skeleton } from "antd";

export const AccordionHeaderSkeleton = () => {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 24px",
                borderBottom: "1px solid #d9d9d9",
                gap: "12px",
            }}
        >
            <Skeleton.Avatar active size="small" shape="circle" />
            <Skeleton.Input active size="small" style={{ width: "200px" }} />
        </div>
    );
};
