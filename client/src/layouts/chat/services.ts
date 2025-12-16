import Axios from "@/lib/axios-instance";

export async function fetchChats() {
  const options = { method: "GET", url: "/chats" };
  return (await Axios.request(options)).data;
}
