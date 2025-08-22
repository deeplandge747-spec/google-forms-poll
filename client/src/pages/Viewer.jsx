import { useParams, Link as RouterLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Box, Button, Heading, Input, Textarea, RadioGroup, Radio, Stack,
  CheckboxGroup, Checkbox, NumberInput, NumberInputField, Text, Link, VStack, Divider
} from "@chakra-ui/react";
import { fetchForm, submitResponse } from "../api";
import NavBar from "../components/NavBar";
import Layout from "../components/Layout";

export default function Viewer(){
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(()=>{
    fetchForm(id).then(setForm);
  }, [id]);

  function setAns(idx, val){
    setAnswers({...answers, [idx]: val});
  }

  async function onSubmit(){
    setError("");
    for (let i=0;i<form.questions.length;i++){
      const q=form.questions[i];
      if (q.required){
        const val = answers[i];
        if (q.type==="multiple_choice"){
          if (!Array.isArray(val) || val.length===0){ setError(`Question ${i+1} is required.`); return; }
        } else if (q.type==="rating"){
          if (!val || val<1 || val>5){ setError(`Question ${i+1} is required.`); return; }
        } else {
          if (!val || String(val).trim()===""){ setError(`Question ${i+1} is required.`); return; }
        }
      }
    }
    await submitResponse(id, { answers });
    setSubmitted(true);
  }

  if (!form) return <Layout page="form"><NavBar/><Box p={6} color="white">Loading...</Box></Layout>;
  if (submitted) return (
    <Layout page="form">
      <NavBar/>
      <VStack p={10} spacing={4} color="white">
        <Heading size="md">Thanks! Your response has been recorded.</Heading>
        <Link as={RouterLink} color="blue.200" to={`/dashboard/${id}`}>View Dashboard</Link>
        <Link href={`http://localhost:4000/api/forms/${id}/responses?format=csv`} color="blue.200">Download CSV</Link>
      </VStack>
    </Layout>
  );

  return (
    <Layout page="form">
      <NavBar/>
      <Box p={8} color="white">
        <Heading mb={2}>{form.title}</Heading>
        {form.description && <Text mb={4} color="whiteAlpha.800">{form.description}</Text>}
        <Divider mb={6} borderColor="whiteAlpha.400"/>
        <VStack align="stretch" spacing={6}>
          {form.questions.map((q, idx)=>(
            <Box key={idx}>
              <Text fontWeight="bold" mb={2}>{idx+1}. {q.prompt}{q.required && " *"}</Text>
              {q.type==="short_text" && (
                <Input placeholder="Your answer" onChange={(e)=> setAns(idx, e.target.value)} bg="white" color="black"/>
              )}
              {q.type==="long_text" && (
                <Textarea placeholder="Your answer" onChange={(e)=> setAns(idx, e.target.value)} bg="white" color="black"/>
              )}
              {q.type==="single_choice" && (
                <RadioGroup onChange={(v)=> setAns(idx, v)}>
                  <Stack>
                    {(q.options||[]).map(opt=> <Radio key={opt} value={opt}>{opt}</Radio>)}
                  </Stack>
                </RadioGroup>
              )}
              {q.type==="multiple_choice" && (
                <CheckboxGroup onChange={(v)=> setAns(idx, v)}>
                  <Stack>
                    {(q.options||[]).map(opt=> <Checkbox key={opt} value={opt}>{opt}</Checkbox>)}
                  </Stack>
                </CheckboxGroup>
              )}
              {q.type==="rating" && (
                <NumberInput min={1} max={5} onChange={(v)=> setAns(idx, Number(v))}>
                  <NumberInputField placeholder="1 to 5" bg="white" color="black"/>
                </NumberInput>
              )}
            </Box>
          ))}
          {error && <Text color="red.300">{error}</Text>}
          <Button colorScheme="green" onClick={onSubmit}>Submit</Button>
        </VStack>
      </Box>
    </Layout>
  );
}
