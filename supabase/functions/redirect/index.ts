import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const shortCode = pathParts[1];

    if (!shortCode) {
      return new Response(
        JSON.stringify({ error: 'Short code is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: urlData, error } = await supabase
      .from('urls')
      .select('*')
      .eq('short_code', shortCode)
      .maybeSingle();

    if (error || !urlData) {
      return new Response(
        JSON.stringify({ error: 'URL not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    await supabase
      .from('urls')
      .update({ clicks: urlData.clicks + 1 })
      .eq('id', urlData.id);

    const userAgent = req.headers.get('user-agent') || '';
    const referer = req.headers.get('referer') || '';

    await supabase
      .from('analytics')
      .insert({
        url_id: urlData.id,
        user_agent: userAgent,
        referer: referer,
        ip_address: req.headers.get('x-forwarded-for') || '',
      });

    return new Response(
      JSON.stringify({ redirectUrl: urlData.original_url }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});