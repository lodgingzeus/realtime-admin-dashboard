import { DollarOutlined } from "@ant-design/icons"
import { Card } from "antd"
import { Area, AreaConfig } from "@ant-design/plots"
import { Text } from "../text"
import { useList } from "@refinedev/core"
import { DASHBOARD_DEALS_CHART_QUERY } from "@/graphql/queries"
import React from "react"
import { mapDealsData } from "@/utilities"
import { GetFieldsFromList } from "@refinedev/nestjs-query"
import { DashboardDealsChartQuery } from "@/graphql/types"

const DealsChart = () => {

  const { result, query: { isLoading } } = useList<GetFieldsFromList<DashboardDealsChartQuery>>({
    resource: 'dealStages',
    meta: {
      gqlQuery: DASHBOARD_DEALS_CHART_QUERY
    }
  })

  const dealData = React.useMemo(() => {
    return mapDealsData(result?.data);
  }, [result?.data])

  const config = {
    data: dealData || [],
    xField: 'timeText',
    yField: 'value',
    seriesField: 'state',
    smooth: true,
    animation: {
      appear: {
        animation: 'wave-in',
        duration: 1200,
      },
    },
    areaStyle: {
      fillOpacity: 0.65,
    },
    line: {
      size: 2.5,
    },
    point: {
      size: 4,
      shape: 'circle',
      style: {
        fill: 'white',
        stroke: '#5B8FF9',
        lineWidth: 2,
      },
    },
    tooltip: {
      showTitle: true,
      shared: true,
      showMarkers: true,
      formatter: (datum: any) => {
        return {
          name: datum.state,
          value: `$${datum.value?.toLocaleString() || 0}`,
        };
      },
    },
    legend: {
      position: 'top' as const,
      offsetY: -5,
      itemName: {
        style: {
          fontSize: 12,
          fontWeight: 500,
        },
      },
      marker: {
        symbol: 'circle',
        style: {
          r: 5,
        },
      },
    },
    xAxis: {
      label: {
        autoRotate: false,
        style: {
          fontSize: 11,
          fill: '#666',
        },
      },
      line: {
        style: {
          stroke: '#e8e8e8',
        },
      },
    },
    yAxis: {
      label: {
        formatter: (v: string) => `$${Number(v).toLocaleString()}`,
        style: {
          fontSize: 11,
          fill: '#666',
        },
      },
      grid: {
        line: {
          style: {
            stroke: '#f0f0f0',
            lineWidth: 1,
            lineDash: [4, 5],
            strokeOpacity: 0.7,
          },
        },
      },
    },
  } as any

  return (
    <Card
      style={{ height: '100%'}}
      headStyle={{padding: '8px 16px'}}
      bodyStyle={{ padding: '24px 24px 0 24px'}}
      title = {
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <DollarOutlined />
          <Text size="sm" style={{marginLeft: '0.5rem'}}>
            Deals
          </Text>
        </div>
      }
    >
      <Area {...config} height={325}/>
    </Card>
  )
}

export default DealsChart