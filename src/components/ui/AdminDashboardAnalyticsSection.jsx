import AdminAnalyticsPanel from './AdminAnalyticsPanel'

function AdminDashboardAnalyticsSection({ analytics }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-black italic text-white">
        Analítica académica
      </h2>

      <AdminAnalyticsPanel analytics={analytics} />
    </section>
  )
}

export default AdminDashboardAnalyticsSection