import { Body, ConflictException, Controller, HttpCode, Post, UsePipes } from "@nestjs/common";
import { hash } from "bcryptjs";
import { ZodValidatePipe } from "src/pipes/zod-validate-pipe";
import { PrismaService } from "src/prisma/prisma.service";
import { z } from "zod";

const createAccountBodySchema =  z.object({
  name: z.string(),
  email: z.email().min(1),
  password: z.string().min(6),
});

type CreateAccountBodySchema = z.infer<typeof createAccountBodySchema>;

@Controller('/accounts')
export class CreateAccountController {
constructor(private prisma: PrismaService) {}

  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidatePipe(createAccountBodySchema))
  async handle(@Body() body: CreateAccountBodySchema) {
    const { name, email, password } = body;

    const userWithSameEmail = await this.prisma.user.findUnique({
      where: {
        email,
      }
    });

    if(userWithSameEmail) {
      throw new ConflictException('Email already in use');
    }

    const passwordHashed = await hash(password, 8);

    await this.prisma.user.create({
      data: {
        name,
        email,
        password: passwordHashed,
      }
    });
  }
}