import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Box, Heading, Text, SimpleGrid, Select } from "@chakra-ui/react";
import { Pie, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { fetchAnalytics } from "../api";
import NavBar from "../components/NavBar";
import Layout from "../components/Layout";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const COLORS = ["#6366F1","#22C55E","#06B6D4","#F97316","#E11D48","#A855F7","#F59E0B","#10B981"];

export default function Dashboard(){
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [kind, setKind] = useState("pie");

  useEffect(()=>{
    const int = setInterval(()=> fetchAnalytics(id).then(setData), 2000);
    fetchAnalytics(id).then(setData);
    return ()=> clearInterval(int);
  }, [id]);

  if (!data) return <Layout page="dashboard"><NavBar/><Box p={6} color="white">Loading...</Box></Layout>;

  return (
    <Layout page="dashboard">
      <NavBar/>
      <Box p={8} color="white">
        <Heading mb={2}>Dashboard — {data.title}</Heading>
        <Text mb={6}>Total responses: {data.totalResponses}</Text>
        <Select value={kind} onChange={(e)=> setKind(e.target.value)} width="200px" mb={6} bg="white" color="black">
          <option value="pie">Pie Charts</option>
          <option value="bar">Bar Charts</option>
        </Select>

        <SimpleGrid columns={[1, 1, 2]} spacing={8}>
          {data.questions.map((q, idx)=>{
            if (q.counts){
              const labels = Object.keys(q.counts);
              const values = labels.map(k => q.counts[k]);
              const chartData = { 
                labels, 
                datasets: [{ 
                  label: q.prompt, 
                  data: values,
                  backgroundColor: labels.map((_,i)=> COLORS[i % COLORS.length])
                }] 
              };
              return (
                <Box key={idx} borderWidth="1px" borderColor="whiteAlpha.400" rounded="lg" p={4}>
                  <Heading size="sm" mb={3}>{idx+1}. {q.prompt}</Heading>
                  {labels.length === 0 ? <Text color="whiteAlpha.800">No data yet</Text> : (kind==="pie" ? <Pie data={chartData}/> : <Bar data={chartData}/>)}
                </Box>
              );
            } else {
              return (
                <Box key={idx} borderWidth="1px" borderColor="whiteAlpha.400" rounded="lg" p={4}>
                  <Heading size="sm" mb={1}>{idx+1}. {q.prompt}</Heading>
                  <Text color="whiteAlpha.800">Filled responses: {q.filled}</Text>
                </Box>
              );
            }
          })}
        </SimpleGrid>
      </Box>
    </Layout>
  );
}
