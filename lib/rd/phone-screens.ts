/* ════════════════════════════════════════════════════════════════════
   LAS "PELÍCULAS" DE LAS APPS (HTML fijo)
   Cada <div class="win" id="winN"> es la pantalla de una app. N = posición del proyecto en
   projects.tsx (win0 = ZIO AUTOS, win1 = NutriFlow, win2 = AlicIA).
   ════════════════════════════════════════════════════════════════════ */
export const PHONE_SCREENS = `<div class="win" id="win0" data-dur="10.5" aria-hidden="true">
                    <div class="wbar"><b>ZIO AUTOS</b><span class="pill">IA</span></div>
                    <div class="layers">
                      <div class="layer center" data-at="0.2" data-off="1.7"><div class="zlogo">ZIO</div><div class="zsub">AUTOS</div></div>
                      <div class="layer" data-at="1.8" data-off="6.9">
                        <div class="scan"><svg class="car" viewBox="0 0 150 60"><path d="M8 46V38Q8 32 16 30L36 26 52 12Q56 9 62 9H96Q103 9 108 15L118 27 134 31Q142 33 142 40V46H125A9 9 0 0 0 107 46H49A9 9 0 0 0 31 46Z"/><circle cx="40" cy="46" r="7.5"/><circle cx="116" cy="46" r="7.5"/><path d="M57 14 46 27H77V14ZM82 14V27H108L99 15Z"/></svg><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><span class="scanline"></span></div>
                        <div class="statbox">
                          <p class="stat" data-at="2" data-off="4.8"><i class="spin"></i>Analizando imagen…</p>
                          <p class="stat ok" data-at="5"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>Vehículo detectado</p>
                        </div>
                        <div class="scr-row" data-at="5.4"><span class="pill">3D</span><span class="pill">IA</span><span class="pill">Imagen</span></div>
                      </div>
                      <div class="layer" data-at="7.1">
                        <div class="view3d"><svg class="car" viewBox="0 0 150 60"><path d="M8 46V38Q8 32 16 30L36 26 52 12Q56 9 62 9H96Q103 9 108 15L118 27 134 31Q142 33 142 40V46H125A9 9 0 0 0 107 46H49A9 9 0 0 0 31 46Z"/><circle cx="40" cy="46" r="7.5"/><circle cx="116" cy="46" r="7.5"/></svg><span class="floor"></span></div>
                        <div class="plat" data-at="7.6"><span>Android</span><span>iOS</span></div>
                        <p class="cap" data-at="8">Un único código</p>
                        <div class="bars" data-at="8.8"><i></i><i></i><i></i><i></i><i></i></div>
                      </div>
                    </div>
                  </div>

                  <div class="win" id="win1" data-dur="10.5" aria-hidden="true">
                    <div class="wbar"><b>NutriFlow</b><span class="pill">Menú</span></div>
                    <div class="layers">
                      <div class="layer" data-at="0.2" data-off="5.1">
                        <div class="ring-wrap"><svg viewBox="0 0 100 100"><circle class="trk" cx="50" cy="50" r="40"/><circle class="pg" id="ring" cx="50" cy="50" r="40"/></svg><div class="ring-n"><b id="kc">0</b><small>kcal</small></div></div>
                        <ul class="items">
                          <li data-at="0.9" data-kc="150" data-ring="0.333"><span>Avena</span><em>150</em></li>
                          <li data-at="1.9" data-kc="240" data-ring="0.533"><span>Plátano</span><em>90</em></li>
                          <li data-at="2.9" data-kc="300" data-ring="0.667"><span>Yogur</span><em>60</em></li>
                        </ul>
                        <p class="cap" data-at="3.8">Desayuno · 300 kcal</p>
                      </div>
                      <div class="layer" data-at="5.3">
                        <div class="meal" data-at="5.5" style="--w:21%"><span>Desayuno</span><i></i><em>300</em></div>
                        <div class="meal" data-at="6.1" style="--w:46%"><span>Comida</span><i></i><em>650</em></div>
                        <div class="meal" data-at="6.7" style="--w:32%"><span>Cena</span><i></i><em>450</em></div>
                        <p class="total" data-at="7.4">Total del día<b>1.400 kcal</b></p>
                        <div class="week" data-at="8.4"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                      </div>
                    </div>
                  </div>

                  <div class="win" id="win2" data-dur="11.5" aria-hidden="true">
                    <div class="chat-top"><span class="av">A</span><div><b>AlicIA</b><small class="sub"><span class="s1">en línea · WhatsApp Business</span><span class="s2">escribiendo…</span></small></div></div>
                    <div class="msgs">
                      <p class="m in" data-at="0.6">Hola, quería consultar una cosa sobre mi pedido.</p>
                      <span data-at="1.6" data-off="2.7" data-flag="typing" hidden></span>
                      <p class="m out" data-at="2.8">Hola, soy AlicIA. Cuéntame y te ayudo.</p>
                      <p class="m in file" data-at="4.2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>foto_pedido.jpg</p>
                      <span data-at="5" data-off="6.1" data-flag="typing" hidden></span>
                      <p class="m out" data-at="6.2">Imagen analizada. Ya lo tengo todo.</p>
                      <p class="m sys mute" data-at="7.4">Conversación finalizada</p>
                      <p class="m sys mute" data-at="8.4">Generando informe…</p>
                      <p class="m sys" data-at="9.6"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>Informe enviado al responsable</p>
                    </div>
                  </div>`