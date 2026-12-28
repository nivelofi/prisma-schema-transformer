import { getDMMF } from "@prisma/internals";

import { fixPrismaFile } from "../src";

describe("deserializer tests", () => {
  test("deserialized model is identical with the input from simple schema", async () => {
    const schemaPath = "./fixtures/simple.prisma";

    const outputSchema = await fixPrismaFile(schemaPath);
    expect(outputSchema).toMatchSnapshot();
  });

  test("deserialized model is identical with the input from blog schema", async () => {
    const schemaPath = "./fixtures/blog.prisma";

    const outputSchema = await fixPrismaFile(schemaPath);
    expect(outputSchema).toMatchSnapshot();
  });

  test("deserialized model is excluding users model", async () => {
    const schemaPath = "./fixtures/simple.prisma";

    const outputSchema = await fixPrismaFile(schemaPath, ["users"]);
    expect(outputSchema).toMatchSnapshot();
  });

  test("relations keep their onDelete rule", async () => {
    const outputSchema = await fixPrismaFile("./fixtures/onDelete.prisma");
    const { datamodel } = await getDMMF({ datamodel: outputSchema });

    const onDelete = Object.fromEntries(
      datamodel.models.map(({ name, fields }) => [
        name,
        fields.find((field) => field.name === "batch")?.relationOnDelete,
      ])
    );

    expect(onDelete).toEqual({
      Batch: undefined,
      Item: "Restrict",
      Note: "Cascade",
      Tag: undefined,
    });
  });
});
