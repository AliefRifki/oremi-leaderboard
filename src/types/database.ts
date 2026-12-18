
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "match_results": {
                  Row: {
                    "base_points": number | null,"lalai_tutup_kartu_count": number,"lupa_ceki_count": number,"match_id": string,"note": string | null,"penalty_points": number | null,"player_id": string,"remaining_cards": number,"salah_banting_count": number,"telat_buka_3_wajik_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "base_points"?: never,"lalai_tutup_kartu_count"?: number,"lupa_ceki_count"?: number,"match_id": string,"note"?: string | null,"penalty_points"?: never,"player_id": string,"remaining_cards": number,"salah_banting_count"?: number,"telat_buka_3_wajik_count"?: number
                  }
                  Update: {
                    "base_points"?: never,"lalai_tutup_kartu_count"?: number,"lupa_ceki_count"?: number,"match_id"?: string,"note"?: string | null,"penalty_points"?: never,"player_id"?: string,"remaining_cards"?: number,"salah_banting_count"?: number,"telat_buka_3_wajik_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "match_results_match_id_fkey"
      columns: ["match_id"]
isOneToOne: false
      referencedRelation: "matches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "match_results_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "player_standings"
      referencedColumns: ["player_id"]
    },{
      foreignKeyName: "match_results_player_id_fkey"
      columns: ["player_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["id"]
    }
                  ]
                },"matches": {
                  Row: {
                    "id": string,"photo_path": string,"round_no": number,"submitted_at": string,"submitted_by": string,"table_no": number,"tournament_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"photo_path": string,"round_no": number,"submitted_at"?: string,"submitted_by": string,"table_no": number,"tournament_id": string
                  }
                  Update: {
                    "id"?: string,"photo_path"?: string,"round_no"?: number,"submitted_at"?: string,"submitted_by"?: string,"table_no"?: number,"tournament_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "matches_submitted_by_fkey"
      columns: ["submitted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "matches_tournament_id_fkey"
      columns: ["tournament_id"]
isOneToOne: false
      referencedRelation: "tournaments"
      referencedColumns: ["id"]
    }
                  ]
                },"players": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"team_id": string,"tournament_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"team_id": string,"tournament_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"team_id"?: string,"tournament_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "players_team_id_tournament_id_fkey"
      columns: ["team_id","tournament_id"]
isOneToOne: false
      referencedRelation: "team_standings"
      referencedColumns: ["team_id","tournament_id"]
    },{
      foreignKeyName: "players_team_id_tournament_id_fkey"
      columns: ["team_id","tournament_id"]
isOneToOne: false
      referencedRelation: "teams"
      referencedColumns: ["id","tournament_id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["staff_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name": string,"id": string,"role": Database["public"]['Enums']["staff_role"]
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string,"role"?: Database["public"]['Enums']["staff_role"]
                  }
                  Relationships: [
                    
                  ]
                },"seatings": {
                  Row: {
                    "player_id": string,"round_no": number,"seat": Database["public"]['Enums']["seat_suit"],"table_no": number,"team_id": string,"tournament_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "player_id": string,"round_no": number,"seat": Database["public"]['Enums']["seat_suit"],"table_no": number,"team_id": string,"tournament_id": string
                  }
                  Update: {
                    "player_id"?: string,"round_no"?: number,"seat"?: Database["public"]['Enums']["seat_suit"],"table_no"?: number,"team_id"?: string,"tournament_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "seatings_player_id_tournament_id_team_id_fkey"
      columns: ["player_id","tournament_id","team_id"]
isOneToOne: false
      referencedRelation: "player_standings"
      referencedColumns: ["player_id","tournament_id","team_id"]
    },{
      foreignKeyName: "seatings_player_id_tournament_id_team_id_fkey"
      columns: ["player_id","tournament_id","team_id"]
isOneToOne: false
      referencedRelation: "players"
      referencedColumns: ["id","tournament_id","team_id"]
    }
                  ]
                },"teams": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"tournament_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"tournament_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"tournament_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "teams_tournament_id_fkey"
      columns: ["tournament_id"]
isOneToOne: false
      referencedRelation: "tournaments"
      referencedColumns: ["id"]
    }
                  ]
                },"tournaments": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"round_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"round_count"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"round_count"?: number
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "player_standings": {
                  Row: {
                    "base_points": number,"matches_played": number,"name": string,"penalty_points": number,"player_id": string,"rank": number | null,"team_id": string,"team_name": string,"total_points": number,"tournament_id": string,"wins": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "players_team_id_tournament_id_fkey"
      columns: ["team_id","tournament_id"]
isOneToOne: false
      referencedRelation: "team_standings"
      referencedColumns: ["team_id","tournament_id"]
    },{
      foreignKeyName: "players_team_id_tournament_id_fkey"
      columns: ["team_id","tournament_id"]
isOneToOne: false
      referencedRelation: "teams"
      referencedColumns: ["id","tournament_id"]
    }
                  ]
                },"team_standings": {
                  Row: {
                    "name": string,"penalty_points": number,"player_count": number,"rank": number | null,"team_id": string,"total_points": number,"tournament_id": string,"wins": number
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "teams_tournament_id_fkey"
      columns: ["tournament_id"]
isOneToOne: false
      referencedRelation: "tournaments"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "draw_round":
{ Args: { "p_round_no": number,"p_tournament_id": string }; Returns: undefined
                           },
"submit_match":
{ Args: { "p_photo_path": string,"p_results": Json,"p_round_no": number,"p_table_no": number,"p_tournament_id": string }; Returns: string
                           }
          }
          Enums: {
            "seat_suit": "diamond"|"spade"|"heart"|"club","staff_role": "admin"|"referee"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "seat_suit": ["diamond", "spade", "heart", "club"],"staff_role": ["admin", "referee"]
          }
        }
} as const
