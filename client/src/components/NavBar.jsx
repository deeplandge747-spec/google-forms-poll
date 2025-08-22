import { HStack, Heading, Spacer, Button } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

export default function NavBar(){
  return (
    <HStack px={6} py={4} borderBottom="1px solid rgba(255,255,255,0.15)" bg="transparent" position="sticky" top="0" zIndex="100" color="white">
      <Heading size="md" bgGradient="linear(to-r, teal.300, purple.400)" bgClip="text">
        Forms & Polls
      </Heading>
      <Spacer/>
      <HStack spacing={3}>
        <Button as={RouterLink} to="/" variant="outline" colorScheme="whiteAlpha">Home</Button>
        <Button as={RouterLink} to="/my-forms" variant="outline" colorScheme="whiteAlpha">My Forms</Button>
      </HStack>
    </HStack>
  );
}
