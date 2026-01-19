import { Space, Tag, Typography } from "antd";

import { CustomAvatar } from "@/components";
import type { Task } from "@/graphql/schema.types";

type Props = {
    users?: Task["users"];
};

export const UsersHeader = ({ users = [] }: Props) => {
    if (users.length > 0) {
        return (
            <Space size={[0, 8]} wrap>
                {users.map((user) => (
                    <Tag key={user.id}>
                        <CustomAvatar
                            name={user.name}
                            src={user.avatarUrl}
                            style={{ marginRight: 4 }}
                        />
                        {user.name}
                    </Tag>
                ))}
            </Space>
        );
    }

    return <Typography.Link>Assign to users</Typography.Link>;
};
