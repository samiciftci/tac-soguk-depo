on run
	set targetURL to "http://127.0.0.1:5001"
	set healthURL to targetURL & "/api/health"

	repeat with attemptNumber from 1 to 120
		try
			do shell script "/usr/bin/curl -fsS --max-time 2 " & quoted form of healthURL & " >/dev/null 2>&1"
			do shell script "/usr/bin/open " & quoted form of targetURL
			return
		on error
			delay 1
		end try
	end repeat

	display dialog "TAÇ Soğuk Depo sunucusu başlatılamadı." buttons {"Tamam"} default button "Tamam" with icon stop
end run
