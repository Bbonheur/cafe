import { useGetDashboardStats, getGetDashboardStatsQueryKey, useGetDashboardActivity, getGetDashboardActivityQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, List, CheckCircle, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: activity, isLoading: activityLoading } = useGetDashboardActivity({ query: { queryKey: getGetDashboardActivityQueryKey() } });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground font-serif">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your menu performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Items" 
          value={stats?.totalItems} 
          icon={Package} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Categories" 
          value={stats?.totalCategories} 
          icon={List} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Active Items" 
          value={stats?.activeItems} 
          icon={CheckCircle} 
          loading={statsLoading} 
          className="text-green-600"
        />
        <StatsCard 
          title="Inactive Items" 
          value={stats?.inactiveItems} 
          icon={XCircle} 
          loading={statsLoading} 
          className="text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="space-y-6">
                {activity.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-start relative">
                    {idx !== activity.length - 1 && (
                      <div className="absolute left-[11px] top-8 bottom-[-24px] w-px bg-border" />
                    )}
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 border border-primary/20">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {item.entityName} <span className="text-muted-foreground font-normal">was {item.action}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(item.timestamp), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                    <div className="text-xs font-medium px-2 py-1 rounded bg-muted text-muted-foreground capitalize">
                      {item.entityType.replace('_', ' ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No recent activity to display.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, loading, className = "" }: any) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <div className="h-8 w-16 bg-muted/50 rounded animate-pulse" />
            ) : (
              <p className="text-3xl font-bold font-serif text-foreground">{value ?? 0}</p>
            )}
          </div>
          <div className={`p-3 bg-primary/5 rounded-lg ${className}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
