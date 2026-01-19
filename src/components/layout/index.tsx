import { ThemedLayout, ThemedTitle } from "@refinedev/antd"
import Header from "./header"

const Layout = ({ children }: React.PropsWithChildren) => {
  return (
    <ThemedLayout
        Header = {Header}
        Title = {(titleProps) => <ThemedTitle {...titleProps} text="Realtime Admin" />}
    >
      {children}
    </ThemedLayout>
  )
}

export default Layout