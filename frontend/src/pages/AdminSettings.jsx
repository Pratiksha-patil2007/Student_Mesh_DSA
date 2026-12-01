import AdminLayout from "../components/AdminLayout";
import SettingsContent from "../components/SettingsContent";

function AdminSettings() {
  return (
    <AdminLayout>
      <SettingsContent role="admin" />
    </AdminLayout>
  );
}

export default AdminSettings;