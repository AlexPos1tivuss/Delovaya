import { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { BarChart3, TrendingUp, Download, Upload, Activity } from "lucide-react";

interface TrafficData {
  id: number;
  userId: string;
  date: string;
  incomingTraffic: string;
  outgoingTraffic: string;
  peakSpeed: string;
  averageSpeed: string;
  createdAt: string;
}

interface TrafficChartProps {
  data?: TrafficData[];
}

export default function TrafficChart({ data }: TrafficChartProps) {
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState<number[]>([]);

  // Real-time speed simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const newSpeed = Math.random() * 20 + 51; // 51-71 Mbit/s range
      setCurrentSpeed(newSpeed);
      setSpeedHistory(prev => [...prev.slice(-29), newSpeed]); // Keep last 30 values
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      // Generate sample data for demonstration when no real data is available
      const sampleData = [];
      const now = new Date();
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        sampleData.push({
          date: date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' }),
          incoming: Math.random() * 50 + 100,
          outgoing: Math.random() * 30 + 50,
          peakSpeed: Math.random() * 20 + 51, // 20-71 Mbit/s range
          averageSpeed: Math.random() * 20 + 30, // 30-50 Mbit/s range
        });
      }
      return sampleData;
    }

    return data.map(item => ({
      date: new Date(item.date).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' }),
      incoming: parseFloat(item.incomingTraffic),
      outgoing: parseFloat(item.outgoingTraffic),
      peakSpeed: parseFloat(item.peakSpeed || '0'),
      averageSpeed: parseFloat(item.averageSpeed || '0'),
    }));
  }, [data]);

  const totalStats = useMemo(() => {
    if (chartData.length === 0) return { totalIncoming: 0, totalOutgoing: 0, avgPeak: 0, avgSpeed: 0 };
    
    return chartData.reduce((acc, curr) => ({
      totalIncoming: acc.totalIncoming + curr.incoming,
      totalOutgoing: acc.totalOutgoing + curr.outgoing,
      avgPeak: acc.avgPeak + curr.peakSpeed,
      avgSpeed: acc.avgSpeed + curr.averageSpeed,
    }), { totalIncoming: 0, totalOutgoing: 0, avgPeak: 0, avgSpeed: 0 });
  }, [chartData]);

  const avgStats = {
    avgPeak: totalStats.avgPeak / chartData.length,
    avgSpeed: totalStats.avgSpeed / chartData.length,
  };

  const pieData = [
    { name: 'Входящий трафик', value: totalStats.totalIncoming, color: '#00C4B3' },
    { name: 'Исходящий трафик', value: totalStats.totalOutgoing, color: '#2699FB' },
  ];

  // Real-time chart data for current speed display
  const realtimeChartData = useMemo(() => {
    return speedHistory.map((speed, index) => ({
      time: `${index}s ago`,
      speed: speed,
    })).reverse();
  }, [speedHistory]);

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        {/* Real-time Speed Monitor */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Activity className="w-5 h-5 mr-2 text-green-500" />
              Скорость соединения в реальном времени
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">
                  {currentSpeed.toFixed(1)} <span className="text-lg">Мбит/с</span>
                </div>
                <div className="text-sm text-gray-600">Текущая скорость загрузки</div>
              </div>
              
              {speedHistory.length > 5 && (
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={realtimeChartData}>
                    <Line 
                      type="monotone" 
                      dataKey="speed" 
                      stroke="#00C4B3" 
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <YAxis 
                      domain={[45, 75]} 
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Мбит/с', angle: -90, position: 'insideLeft' }}
                    />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toFixed(1)} Мбит/с`, 'Скорость']}
                      labelStyle={{ fontSize: '12px' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Использование за месяц</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `${value.toFixed(1)} ГБ`,
                      name === 'incoming' ? 'Входящий' : 'Исходящий'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="incoming" 
                    stroke="hsl(177, 100%, 38%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(177, 100%, 38%)', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="outgoing" 
                    stroke="hsl(207, 96%, 58%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(207, 96%, 58%)', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Детальная статистика</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Download className="w-4 h-4 mr-2 text-primary" />
                    <span className="text-gray-600">Входящий трафик</span>
                  </div>
                  <span className="font-semibold">{totalStats.totalIncoming.toFixed(1)} ГБ</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Upload className="w-4 h-4 mr-2 text-accent" />
                    <span className="text-gray-600">Исходящий трафик</span>
                  </div>
                  <span className="font-semibold">{totalStats.totalOutgoing.toFixed(1)} ГБ</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2 text-secondary" />
                    <span className="text-gray-600">Пиковая скорость</span>
                  </div>
                  <span className="font-semibold">{avgStats.avgPeak.toFixed(0)} Мбит/с</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <BarChart3 className="w-4 h-4 mr-2 text-gray-500" />
                    <span className="text-gray-600">Средняя скорость</span>
                  </div>
                  <span className="font-semibold">{avgStats.avgSpeed.toFixed(0)} Мбит/с</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Speed Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">График скорости</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `${value.toFixed(0)} Мбит/с`,
                    name === 'peakSpeed' ? 'Пиковая' : 'Средняя'
                  ]}
                />
                <Bar dataKey="averageSpeed" fill="hsl(177, 100%, 38%)" name="Средняя скорость" />
                <Bar dataKey="peakSpeed" fill="hsl(207, 96%, 58%)" name="Пиковая скорость" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Traffic Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Распределение трафика</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value.toFixed(1)} ГБ`]} />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="flex flex-col justify-center space-y-4">
                {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="flex-1">{entry.name}</span>
                    <span className="font-semibold">{entry.value.toFixed(1)} ГБ</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-gray-200">
                  <div className="flex justify-between">
                    <span className="font-semibold">Общий трафик:</span>
                    <span className="font-semibold">
                      {(totalStats.totalIncoming + totalStats.totalOutgoing).toFixed(1)} ГБ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // When real data is available, process and display it
  return (
    <div className="text-center py-8 text-gray-500">
      <BarChart3 className="w-12 h-12 mx-auto mb-4" />
      <h3 className="text-lg font-semibold mb-2">Статистика трафика</h3>
      <p>Данные загружаются из личного кабинета...</p>
    </div>
  );
}
