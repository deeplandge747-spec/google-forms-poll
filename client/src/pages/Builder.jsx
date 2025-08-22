import { useState } from "react";
import {
  Box, Button, Input, Textarea, Select, Switch, FormControl, FormLabel,
  VStack, HStack, Heading, IconButton, SimpleGrid, Tag, TagLabel, Divider
} from "@chakra-ui/react";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createForm } from "../api";
import NavBar from "../components/NavBar";
import Layout from "../components/Layout";

const NEW_Q = () => ({ type: "short_text", prompt: "", required: false, options: [] });

export default function Builder(){
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [qs, setQs] = useState([NEW_Q()]);
  const [params] = useSearchParams();
  const nav = useNavigate();
  const formType = params.get("type") || "form";

  function addQ(){ setQs([...qs, NEW_Q()]); }
  function delQ(i){ setQs(qs.filter((_,idx)=> idx!==i)); }
  function updQ(i, patch){ setQs(qs.map((q,idx)=> idx===i ? {...q, ...patch} : q)); }
  function addOption(i){
    const val = prompt("Option text?");
    if(!val) return;
    const q = qs[i];
    updQ(i, { options: [...(q.options||[]), val ] });
  }
  function delOption(i, opt){
    const q = qs[i];
    updQ(i, { options: (q.options||[]).filter(o=> o!==opt) });
  }

  async function save(){
    const clean = qs.map(q => {
      if (q.type==="single_choice" || q.type==="multiple_choice"){
        return { ...q, options: (q.options||[]).filter(o=> o && o.trim()!=="") };
      }
      return q;
    });
    const payload = { title, description: desc, type: formType, questions: clean };
    const out = await createForm(payload);
    alert(`Saved! Form ID: ${out.id}\nFill: /form/${out.id}\nDashboard: /dashboard/${out.id}`);
    nav(`/form/${out.id}`);
  }

  return (
    <Layout page="builder">
      <NavBar/>
      <Box p={8} color="white">
        <Heading size="lg" mb={4}>Builder — {formType==="poll" ? "Vote Poll" : "Google Form"}</Heading>
        <VStack align="stretch" spacing={4}>
          <Input placeholder="Title" value={title} onChange={(e)=> setTitle(e.target.value)} bg="white" color="black"/>
          <Textarea placeholder="Description (optional)" value={desc} onChange={(e)=> setDesc(e.target.value)} bg="white" color="black"/>
          <Divider borderColor="whiteAlpha.400"/>
          {qs.map((q, i)=>(
            <Box key={i} p={4} borderWidth="1px" borderColor="whiteAlpha.400" rounded="xl">
              <HStack justify="space-between" mb={3}>
                <Heading size="sm">Question {i+1}</Heading>
                <IconButton aria-label="delete" icon={<DeleteIcon/>} onClick={()=> delQ(i)} />
              </HStack>
              <VStack align="stretch" spacing={3}>
                <Input placeholder="Question text" value={q.prompt} onChange={(e)=> updQ(i,{prompt: e.target.value})} bg="white" color="black"/>
                <SimpleGrid columns={[1,2,3]} spacing={3}>
                  <FormControl>
                    <FormLabel>Type</FormLabel>
                    <Select value={q.type} onChange={(e)=> updQ(i,{type: e.target.value})} bg="white" color="black">
                      <option value="short_text">Short Text</option>
                      <option value="long_text">Long Text</option>
                      <option value="single_choice">Single Choice (Radio)</option>
                      <option value="multiple_choice">Multiple Choice (Checkboxes)</option>
                      <option value="rating">Rating (1–5)</option>
                    </Select>
                  </FormControl>
                  <FormControl display="flex" alignItems="center">
                    <FormLabel mb="0">Required</FormLabel>
                    <Switch isChecked={q.required} onChange={(e)=> updQ(i,{required: e.target.checked})} />
                  </FormControl>
                </SimpleGrid>

                {(q.type==="single_choice" || q.type==="multiple_choice") && (
                  <Box>
                    <HStack mb={2}>
                      <Button size="sm" leftIcon={<AddIcon/>} onClick={()=> addOption(i)}>Add Option</Button>
                    </HStack>
                    <HStack wrap="wrap" spacing={2}>
                      {(q.options||[]).map(opt=> (
                        <Tag key={opt} size="lg" colorScheme="purple" borderRadius="full">
                          <TagLabel>{opt}</TagLabel>
                          <IconButton size="xs" ml={2} icon={<DeleteIcon/>} aria-label="remove" onClick={()=> delOption(i,opt)}/>
                        </Tag>
                      ))}
                    </HStack>
                  </Box>
                )}
              </VStack>
            </Box>
          ))}
          <Button leftIcon={<AddIcon/>} onClick={addQ}>Add Question</Button>
          <Button colorScheme="blue" onClick={save}>Save & Get Link</Button>
        </VStack>
      </Box>
    </Layout>
  );
}
