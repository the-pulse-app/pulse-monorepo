import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '@/supabase/supabase.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';

@Injectable()
export class SearchUserByEmailUseCase {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly profileRepo: ProfileRepositoryInterface,
  ) {}

  async execute(emailRaw: string): Promise<UserSearchResponseDto[]> {
    const q = emailRaw.trim().toLowerCase();
  
    // ✅ validación para parcial
    if (q.length < 3) {
      throw new BadRequestException('Query must be at least 3 characters');
    }
  
    const supabaseAdmin = this.supabaseService.createAdminClient();
  
    const perPage = 1000;
    let page = 1;
  
    const matches: { id: string; email: string }[] = [];
  
    while (page <= 50 && matches.length < 10) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
      if (error) throw new BadRequestException(error.message);
  
      const users = data?.users ?? [];
  
      for (const u of users) {
        if (matches.length >= 10) break;
        const email = typeof u.email === 'string' ? u.email : null;
        if (!email) continue;
        if (email.toLowerCase().includes(q)) {
          matches.push({ id: u.id, email });
        }
      }
  
      if (users.length < perPage) break;
      page++;
    }
  
    if (matches.length === 0) {
      // para búsqueda parcial es mejor devolver [] que 404,
      // pero si tu equipo quiere 404, lo cambiás.
      return [];
    }
  
    // Buscar nombres en paralelo
    const profiles = await Promise.all(matches.map(m => this.profileRepo.findByUserId(m.id)));
  
    return matches.map((m, idx) => ({
      userId: m.id,
      email: m.email,
      name: profiles[idx]?.name ?? null,
    }));
  }
}