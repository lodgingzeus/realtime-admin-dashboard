import { CalendarOutlined } from "@ant-design/icons"
import { Badge, Card, Divider, List } from "antd"
import { Text } from "../text"
import UpcomingEventsSkeleton from "../skeleton/upcoming-events"
import { useList } from "@refinedev/core"
import { DASHBOARD_CALENDAR_UPCOMING_EVENTS_QUERY } from "@/graphql/queries"
import { getDate } from "@/utilities/helpers"
import dayjs from "dayjs"

const UpcomingEvents = () => {

    const { result, query: { isLoading } } = useList({
        resource: 'events',
        pagination: {
            pageSize: 5
        },
        // sorters: [
        //     {
        //         field: 'startDate',
        //         order: 'desc'
        //     }
        // ],
        // filters: [
        //     {
        //         field: 'startDate',
        //         operator: 'gte',
        //         value: dayjs().format('YYYY-MM-DD')
        //     }
        // ],
        meta: {
            gqlQuery: DASHBOARD_CALENDAR_UPCOMING_EVENTS_QUERY
        }
    })

  return (
    <Card 
        style={{ height: '100%'}}
        styles={{ body: { padding: '0 1rem'}, header: { padding: '8px 16px'}}}    
        title={
            <div 
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}
            >
                <CalendarOutlined />
                <Text strong size="sm" style={{marginLeft: '0.7rem'}}>Upcoming Events</Text>
            </div>
        }
    >
      {isLoading ? (
        <List
            itemLayout="horizontal"
            dataSource={Array.from({length: 5}).map((_, index) => ({
                id: index,
            }))}
            renderItem={() => <UpcomingEventsSkeleton />}
        />
      ) : (
        <List
            itemLayout="horizontal"
            dataSource={result?.data || []}
            renderItem={(item) => {
                const renderDate = getDate(item.startDate, item.endDate)
                    
                return (
                    <List.Item
                    >
                        <List.Item.Meta
                            avatar={<Badge color={item.color}/>}
                            title={<Text strong size="xs">{renderDate}</Text>}
                            description={<Text ellipsis={{tooltip: true}} strong>{item.title}</Text>}
                        />
                    </List.Item>
                )
            }}          
        >           
        </List>
      )}
       {!isLoading && result?.data.length === 0 && (
                <span
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '220px',
                        
                    }}
                >
                    No upcoming events
                </span>
            )}
    </Card>
  )
}

export default UpcomingEvents