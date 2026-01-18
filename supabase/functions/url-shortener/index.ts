import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function generateShortCode(length = 6): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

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

    if (req.method === 'POST' && pathParts[1] === 'shorten') {
      const { originalUrl, customAlias } = await req.json();

      if (!originalUrl) {
        return new Response(
          JSON.stringify({ error: 'Original URL is required' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      let shortCode = customAlias;

      if (customAlias) {
        if (customAlias.length < 5) {
          return new Response(
            JSON.stringify({ error: 'Custom alias must be at least 5 characters' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        const { data: existing } = await supabase
          .from('urls')
          .select('id')
          .eq('short_code', customAlias)
          .maybeSingle();

        if (existing) {
          return new Response(
            JSON.stringify({ error: 'This alias is already taken' }),
            {
              status: 409,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      } else {
        let attempts = 0;
        while (attempts < 10) {
          shortCode = generateShortCode();
          const { data: existing } = await supabase
            .from('urls')
            .select('id')
            .eq('short_code', shortCode)
            .maybeSingle();

          if (!existing) break;
          attempts++;
        }
      }

      const { data, error } = await supabase
        .from('urls')
        .insert({
          original_url: originalUrl,
          short_code: shortCode,
          custom_alias: !!customAlias,
        })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({
          shortCode: data.short_code,
          shortUrl: `${url.origin}/${data.short_code}`,
          originalUrl: data.original_url,
        }),
        {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (req.method === 'GET' && pathParts[1] === 'analytics') {
      const shortCode = pathParts[2];

      const { data: urlData } = await supabase
        .from('urls')
        .select('id, clicks, created_at')
        .eq('short_code', shortCode)
        .maybeSingle();

      if (!urlData) {
        return new Response(
          JSON.stringify({ error: 'URL not found' }),
          {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: analyticsData } = await supabase
        .from('analytics')
        .select('*')
        .eq('url_id', urlData.id)
        .order('clicked_at', { ascending: false })
        .limit(100);

      return new Response(
        JSON.stringify({
          clicks: urlData.clicks,
          createdAt: urlData.created_at,
          recentClicks: analyticsData || [],
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (req.method === 'GET' && pathParts[1] === 'recent') {
      const { data, error } = await supabase
        .from('urls')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({ urls: data }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      {
        status: 404,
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