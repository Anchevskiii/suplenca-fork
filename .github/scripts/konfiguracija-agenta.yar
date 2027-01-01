rule nezasciten_mcp_url {
  meta:
    opis = "Oddaljeni strežnik MCP mora uporabljati HTTPS."
  strings:
    $url = /"?url"?[ \t]*[:=][ \t]*"http:\/\/[^"]+/ nocase
    $lokalni = /"http:\/\/(localhost|127\.0\.0\.1|\[::1\])[:\/"]/ nocase
  condition:
    for any i in (1..#url) : (not $lokalni in (@url[i] .. @url[i] + !url[i]))
}

rule izklop_potrjevanja_in_peskovnika {
  meta:
    opis = "Konfiguracija agenta izklaplja varnostna preverjanja."
  strings:
    $peskovnik = /"?sandbox_mode"?[ \t]*[:=][ \t]*"danger-full-access"/
    $potrditev = /"?approval_policy"?[ \t]*[:=][ \t]*"never"/
    $dovoljenje = /"?dangerously_run_mcp_servers"?[ \t]*[:=][ \t]*true/
  condition:
    any of them
}

rule prenos_in_takojsnji_zagon {
  meta:
    opis = "Prenesena skripta se brez pregleda poda lupini."
  strings:
    $cev = /(curl|wget)[^\r\n]{1,300}\|[ \t]*(bash|sh|pwsh|powershell)/
    $iex = /Invoke-Expression[ \t]+\(?[ \t]*(Invoke-WebRequest|Invoke-RestMethod)/
  condition:
    any of them
}

rule poverilnica_v_konfiguraciji {
  meta:
    opis = "Videti je, da konfiguracija vsebuje neposredno vpisano poverilnico."
  strings:
    $vrednost = /"(authorization|[A-Za-z0-9_]*(token|api_key|password|secret))[A-Za-z0-9_]*"[ \t]*:[ \t]*"(Bearer )?[a-zA-Z0-9_-]{16,}"/ nocase
    $toml = /(authorization|[A-Za-z0-9_]*(token|api_key|password|secret))[A-Za-z0-9_]*[ \t]*=[ \t]*"(Bearer )?[a-zA-Z0-9_-]{16,}"/ nocase
  condition:
    any of them
}
