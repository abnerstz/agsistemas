import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { MemberStatus } from '../../common/enums';

@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  /**
   * POST /api/members
   * Cadastrar novo membro via token (público)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createMemberDto: CreateMemberDto) {
    return this.membersService.create(createMemberDto);
  }

  /**
   * GET /api/members
   * Listar todos os membros
   */
  @Get()
  findAll(
    @Query('status') status?: MemberStatus,
    @Query('businessArea') businessArea?: string,
    @Query('search') search?: string,
  ) {
    return this.membersService.findAll({
      status,
      businessArea,
      search,
    });
  }

  /**
   * GET /api/members/:id
   * Buscar membro por ID com estatísticas
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.membersService.findOne(id);
  }
}
