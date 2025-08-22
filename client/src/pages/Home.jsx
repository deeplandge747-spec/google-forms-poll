import { Box, Button, Heading, VStack, HStack, Input, Text } from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import Layout from "../components/Layout";

export default function Home(){
  const nav = useNavigate();
  const [id, setId] = useState("");

  return (
    <Layout page="home">
      <NavBar/>
      <Box p={10} textAlign="center" color="white">
        <Heading mb={6}>
          What do you want to create?
        </Heading>
        <VStack spacing={4}>
          <HStack>
            <Button colorScheme="teal" size="lg" onClick={()=> nav("/builder?type=poll")}>Create Vote Poll</Button>
            <Button colorScheme="purple" size="lg" onClick={()=> nav("/builder?type=form")}>Create Google Form</Button>
          </HStack>
          <HStack pt={6}>
            <Input placeholder="Enter Form ID..." value={id} onChange={(e)=>setId(e.target.value)} width="300px" bg="white" color="black"/>
            <Button onClick={()=> nav(`/form/${id}`)}>Open Form</Button>
            <Button onClick={()=> nav(`/dashboard/${id}`)} colorScheme="blue">Open Dashboard</Button>
          </HStack>
          <Text fontSize="sm" color="whiteAlpha.800">Tip: after creating, you’ll get the ID to share.</Text>
        </VStack>
      </Box>
    </Layout>
  );
}
