import { totalCountVariants } from "@/constants";
import { Card, Skeleton } from "antd";
import { Text } from "../text";
import { Area, AreaConfig } from "@ant-design/plots";

type Props = {
    resource: "companies" | "contacts" | "deals";
    isLoading: boolean;
    totalCount: number;
}

const DashboardTotalCountCard = ({
    resource,
    isLoading,
    totalCount
}: Props) => {

    const { primaryColor, secondaryColor, icon, title, data } = totalCountVariants[resource];

    const config: AreaConfig = {
        data: totalCountVariants[resource].data,
        xField: 'index',
        yField: 'value',
        smooth: true,
        autoFit: true,
        animation: {
            appear: {
                animation: 'wave-in',
                duration: 800,
            },
        },
        tooltip: false,
        axis: false,
        padding: 0,
        line: {
            color: primaryColor,
            size: 2,
        },
        areaStyle: {
            fill: `l(270) 0:${primaryColor}00 0.5:${primaryColor}80 1:${primaryColor}`,
            fillOpacity: 0.6,
        },
    } as any;

  return (
    <Card
        style={{ height: '96px', padding: 0}}
        bodyStyle={ { padding: '8px 8px 8px 12px' } }
        size="small"
    >
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
            }}
        >
            {icon}
            <Text size="md" className="secondary" style={{ marginLeft: '8px' }}>
                {title}
            </Text>
        </div>
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
            }}
        >
            <Text size="xxxl" strong style={
                { 
                    flex: 1, 
                    whiteSpace: 'nowrap', 
                    flexShrink: 0, 
                    textAlign: 'start', 
                    marginLeft: '48px', 
                    fontVariantNumeric: 'tabular-nums'
                }
            }>
                {isLoading ? (
                   <Skeleton.Button 
                    style={{
                        marginTop: '8px',
                        width: '74px'
                    }}
                   /> 
                ) : (
                    <Text>{totalCount}</Text>
                )}
            </Text>

            <Area {...config} style={{ width: '50%' }}/>
        </div>

    </Card>
  )
}

export default DashboardTotalCountCard