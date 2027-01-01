# Avtomatizacija issuejev

Kot vzdrževalec želim predati označen issue agentu, pregledati rezultat in dovoliti samodejno združitev omejenih sprememb.

- Omemba `@pullfrog` sproži izvedbo izbranega issueja. Izvajalec upošteva njegovo polje Issue Type in eno oznako velikosti.
- Ločena izvedba pregleda oceni celoten diff zadnjega commita. Izvajalec dobi največ dva samodejna poskusa popravka; nato PR prevzame človek.
- Samodejna združitev je omejena na majhen Bug ali Task s čistim pregledom, uspešnim CI in brez občutljivih datotek.
- Pri Feature, `size:large`, `needs-human` in občutljivih spremembah mora pooblaščena oseba odobriti zadnji commit. Vzdrževalec lahko avtomatizacijo za posamezen PR ustavi tudi z oznako `needs-human` ali pretvorbo v osnutek.

Preizkus zajema dva majhna issueja, en večji issue, ponovno preverjanje po spremembi commita in predajo po dveh neuspelih popravkih.
