import { useEffect, useState } from "react";
import { Box, Heading, SimpleGrid, Card, CardHeader, CardBody, Button, Text, HStack, Badge } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import NavBar from "../components/NavBar";
import Layout from "../components/Layout";
import { listForms } from "../api";

export default function MyForms(){
  const [items, setItems] = useState([]);
  const [localItems, setLocalItems] = useState([]);

  useEffect(()=>{
    listForms().then(setItems).catch(()=> setItems([]));
    try{
      setLocalItems(JSON.parse(localStorage.getItem("my_forms") || "[]"));
    } catch(e){ setLocalItems([]); }
  }, []);

  const merged = [...items];
  localItems.forEach(li => {
    if (!merged.find(m => m.id === li.id)) merged.push(li);
  });

  return (
    <Layout page="myforms">
      <NavBar/>
      <Box p={8} color="white">
        <Heading mb={6}>My Forms & Polls</Heading>
        <SimpleGrid columns={[1,1,2,3]} spacing={6}>
          {merged.map(f => (
            <Card key={f.id} borderWidth="1px" bg="whiteAlpha.200" backdropFilter="blur(4px)" color="white">
              <CardHeader>
                <HStack justify="space-between">
                  <Heading size="sm">{f.title || "(untitled)"}</Heading>
                  <Badge colorScheme={f.type==="poll" ? "teal" : "purple"}>{f.type || "form"}</Badge>
                </HStack>
              </CardHeader>
              <CardBody>
                <Text fontSize="xs" color="whiteAlpha.800">ID: {f.id}</Text>
                <HStack mt={3} spacing={3}>
                  <Button as={RouterLink} to={`/form/${f.id}`} size="sm">Open Form</Button>
                  <Button as={RouterLink} to={`/dashboard/${f.id}`} size="sm" colorScheme="blue">Dashboard</Button>
                </HStack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      </Box>
    </Layout>
  );
}
