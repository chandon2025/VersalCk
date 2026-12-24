import { ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, XAxis, YAxis, Tooltip, Legend } from 'recharts';
const colors = ['#0f766e', '#f59e0b', '#6366f1', '#e11d48', '#0ea5e9', '#84cc16'];
const Box = ({ title, data, children }) => (
  <div className="card min-w-0"><h2 className="mb-3 font-bold">{title}</h2>
    {data.length ? <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer> : <p className="text-slate-500">No data for this period yet.</p>}
  </div>
);
export const Compare = ({ data }) => (
  <Box title="Income vs expense" data={data}><BarChart data={data}><XAxis dataKey="period" /><YAxis /><Tooltip /><Legend />
    <Bar dataKey="income" fill={colors[0]} /><Bar dataKey="expense" fill={colors[1]} /></BarChart></Box>
);
export const Trend = ({ data }) => (
  <Box title="Spending trend" data={data}><LineChart data={data}><XAxis dataKey="period" /><YAxis /><Tooltip />
    <Line dataKey="expense" stroke={colors[3]} strokeWidth={2} /></LineChart></Box>
);
export const Categories = ({ data }) => (
  <Box title="Spending by category" data={data}><PieChart>
    <Pie data={data.map((d, i) => ({ ...d, fill: colors[i % colors.length] }))} dataKey="total" nameKey="category" innerRadius={55} />
    <Tooltip /><Legend /></PieChart></Box>
);
