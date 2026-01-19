import { CompanyListPage } from "../list";
import { CompanyCreateModal } from "./create-modal";

export const CompanyCreatePage = () => {
    return (
        <CompanyListPage>
            <CompanyCreateModal />
        </CompanyListPage>
    );
};
