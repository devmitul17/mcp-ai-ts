import db from "../../../src/db";
import { users } from "../../../src/db/schema/users.schema";
import { eq, lt, gte, ne, lte } from "drizzle-orm";

export async function getPersonDetails(name: string) {
  try {
    const [usersData] = await db
      .select()
      .from(users)
      .where(eq(users.firstName, name));

    if (!usersData) {
      return `Details of ${name} is not available.`;
    }

    const data = `'${JSON.stringify(usersData)}'`;
    return data;
  } catch (error) {
    const err = `'${JSON.stringify(error)}'`;
    return err;
  }
}

export async function getPersonDetailsbyCity(city: string) {
  try {
    const usersData = await db.select().from(users).where(eq(users.city, city));
    const data = `'${JSON.stringify(usersData)}'`;
    return data;
  } catch (error) {
    const err = `'${JSON.stringify(error)}'`;
    return err;
  }
}

export async function getPersonDetailsbyAge(
  age: number,
  operator: "EQ" | "LTE" | "GTE" | "NE"
) {
  try {
    let condition = eq(users.age, age);
    switch (operator) {
      case "EQ":
        condition = eq(users.age, age);
        break;
      case "LTE":
        condition = lte(users.age, age);
        break;
      case "GTE":
        condition = gte(users.age, age);
        break;
      case "NE":
        condition = ne(users.age, age);
        break;

      default:
        condition = eq(users.age, age);
        break;
    }

    const usersData = await db.select().from(users).where(condition);
    const data = `'${JSON.stringify(usersData)}'`;
    return data;
  } catch (error) {
    const err = `'${JSON.stringify(error)}'`;
    return err;
  }
}
