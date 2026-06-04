import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

interface AnalyticsData {
  weeklyData: { date: string; sales: number; expenses: number; profit: number }[];
  categoryStats: { name: string; value: number }[];
}

interface DashboardChartsProps {
  analytics: AnalyticsData | null;
  lang: 'en' | 'ur';
}

export default function DashboardCharts({ analytics, lang }: DashboardChartsProps) {
  const dummyWeekly = [
    { date: 'May 28', sales: 12000, expenses: 3200, profit: 8800 },
    { date: 'May 29', sales: 14500, expenses: 2800, profit: 11700 },
    { date: 'May 30', sales: 9000, expenses: 5100, profit: 3900 },
    { date: 'May 31', sales: 18400, expenses: 1400, profit: 17000 },
    { date: 'Jun 01', sales: 15000, expenses: 4000, profit: 11000 },
    { date: 'Jun 02', sales: 11500, expenses: 5700, profit: 5800 },
    { date: 'Jun 03', sales: 16800, expenses: 9200, profit: 7600 }
  ];

  const chartData = analytics?.weeklyData || dummyWeekly;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Sales vs Expenses Trend */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 dark:text-zinc-200 mb-4">
          {lang === 'en' ? 'Cash Flow & Sales Trend' : 'کل آمدنی اور اخراجات کا گراف'}
        </h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0c0a09', 
                  borderRadius: '12px', 
                  border: '1px solid #27272a',
                  color: '#fff' 
                }} 
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area type="monotone" name={lang === 'en' ? 'Sales / Cash-In' : 'آمدنی / کیش ان'} dataKey="sales" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              <Area type="monotone" name={lang === 'en' ? 'Expenses / Cash-Out' : 'اخراجات'} dataKey="expenses" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Net Profit Analysis */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 dark:text-zinc-200 mb-4">
          {lang === 'en' ? 'Daily Net Profit (Rs)' : 'روزانہ کا خالص موازنہ منافع'}
        </h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" className="hidden dark:block" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: '#0c0a09', 
                  borderRadius: '12px', 
                  border: '1px solid #27272a',
                  color: '#fff' 
                }} 
              />
              <Bar 
                name={lang === 'en' ? 'Net Profit' : 'خالص منافع'}
                dataKey="profit" 
                fill="#059669" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
